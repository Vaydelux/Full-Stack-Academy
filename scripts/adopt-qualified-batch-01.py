#!/usr/bin/env python3
"""Import only the exact verified artifact into the review branch, without executing imported code."""
import hashlib, json, os, pathlib, re, subprocess, sys, tempfile
SOURCE = "96451e1a5afc2143306c5a1dbdd85ad586d7ece1"
PATCH = "3509db464002334c840de2bfa8dfb60eb4b424235cb1787a8be3d08106452441"
PROJECTION = "de2d509493b6aef658d414dc0dba58f51a13ee04233a8fba18e263a00c12a7ff"
FIXTURE = "7626e62cabd2ea5d856909bbdf2f9d9c4f509f657f57412b58d9c0a4fde64ba6"
MODULES = ["09.02","09.03","11.01","11.02","11.03","11.04","12.01","12.02","12.03"]
IDS = [f"{m}.{i:02d}" for m in MODULES for i in range(1,9)]
SHARED = {"docs/checkpoint.json","package.json","src/content/lesson-registry.tsx","src/lib/academy/published.ts"}
RECEIPT = "docs/release-evidence/automated-batch-01.json"
def sha(b): return hashlib.sha256(b).hexdigest()
def git(*args,cwd=None,input=None):
    return subprocess.run(["git",*args],cwd=cwd,input=input,stdout=subprocess.PIPE,check=True,timeout=180).stdout
def require(ok,msg):
    if not ok: raise RuntimeError(msg)
def object_at(ref,p):
    return git("ls-tree",ref,"--",p)
def main():
    require(os.environ.get("GITHUB_ACTIONS")=="true","Hosted runner only")
    root=pathlib.Path.cwd().resolve()
    head=git("rev-parse","HEAD").decode().strip()
    require(head==os.environ["GITHUB_SHA"],"Wrong review head")
    require(not git("status","--porcelain=v1","--untracked-files=all"),"Dirty review checkout")
    artifact=pathlib.Path(sys.argv[1]).resolve()
    require(root not in artifact.parents,"External artifact only")
    require(sorted(x.name for x in artifact.iterdir())==["batch.patch","receipt.json"],"Artifact inventory drift")
    for p in artifact.iterdir():
        require(p.is_file() and not p.is_symlink() and p.stat().st_size<16*1024*1024,"Unsafe artifact")
    patch=artifact/"batch.patch"; data=patch.read_bytes(); r=json.loads((artifact/"receipt.json").read_bytes())
    require(sha(data)==PATCH==r["patchSha256"],"Patch hash mismatch")
    require(r["schemaVersion"]==1 and r["policy"]=="automated-qualified-human-review-pending" and r["sourceCommit"]==SOURCE and r["qualificationDate"]=="2026-11-28","Receipt identity mismatch")
    require(r["baseline"]==338 and r["target"]==410 and r["modules"]==MODULES and r["lessonIds"]==IDS,"Lesson inventory mismatch")
    require(r["fixture"]=={"files":463,"sha256":FIXTURE} and r["projection"]=={"files":463,"sha256":PROJECTION},"Projection identity mismatch")
    require(r["automatedRuntimePassed"] is True and r["humanEditorialReviewed"] is False and r["humanAccessibilityReviewed"] is False and r["productionDeployed"] is False,"False qualification claims")
    paths=r["changedPaths"]; require(len(paths)==465 and paths==sorted(set(paths)),"Invalid receipt paths")
    expected={f"src/content/lessons/{i}.{ext}" for i in IDS for ext in ("mdx","meta.json")}
    require(expected.issubset(paths) and SHARED.issubset(paths) and RECEIPT in paths,"Missing expected files")
    require(all(p in expected or p in SHARED or p==RECEIPT or re.fullmatch(r"labs/(?:forms-query-|nestjs-|postgresql-)[a-z0-9-]+/[a-zA-Z0-9_./-]+",p) for p in paths),"Out-of-scope path")
    require(all(".." not in pathlib.PurePosixPath(p).parts and not p.startswith("/") for p in paths),"Path traversal")
    require(sum(p.startswith("labs/") for p in paths)==316,"Lab inventory mismatch")
    require(json.loads((root/"docs/checkpoint.json").read_bytes())["snapshot"]["publishedLessons"]==338,"Unexpected current baseline")
    for p in paths:
        if p!="docs/checkpoint.json": require(object_at(SOURCE,p)==object_at(head,p),"Review branch conflict: "+p)
    with tempfile.TemporaryDirectory(dir=os.environ["RUNNER_TEMP"]) as tmp:
        work=pathlib.Path(tmp)/"fixture"
        git("worktree","add","--detach",str(work),SOURCE)
        try:
            git("apply","--index","--check",str(patch),cwd=work)
            git("apply","--index",str(patch),cwd=work)
            names=git("diff","--cached","--name-only","-z",cwd=work).decode().split("\0")[:-1]
            require(sorted(names)==paths,"Patch path inventory mismatch")
            raw=git("diff","--cached","--name-status","-z",cwd=work).decode().split("\0")[:-1]
            status=dict(zip(raw[1::2],raw[::2]))
            require(len(status)==465 and all(status[p]==("M" if p in SHARED else "A") for p in paths),"Unexpected patch operations")
            digest=hashlib.sha256()
            for p in paths:
                f=work/p
                require(f.is_file() and not f.is_symlink(),"Unexpected postimage type")
                if p not in {"docs/checkpoint.json",RECEIPT}:
                    digest.update(p.encode()+b"\0"+f.read_bytes()+b"\0")
            require(digest.hexdigest()==PROJECTION,"Postimage digest mismatch")
            embedded=json.loads((work/RECEIPT).read_bytes())
            require(embedded=={k:v for k,v in r.items() if k not in {"changedPaths","patchSha256"}},"Embedded provenance mismatch")
            cp=json.loads((work/"docs/checkpoint.json").read_bytes())
            require(cp["snapshot"]["publishedLessons"]==410 and cp["status"]=="automated-qualified-release-candidate","Incorrect checkpoint")
            for i in IDS:
                meta=json.loads((work/f"src/content/lessons/{i}.meta.json").read_bytes())
                require(meta["id"]==i and meta["reviewedAt"] is None and meta["automatedQualifiedAt"]==r["qualificationDate"],"Invalid lesson provenance: "+i)
            tree=git("write-tree",cwd=work).decode().strip()
            pathspec=b"".join(p.encode()+b"\0" for p in paths)
            git("restore","--source="+tree,"--staged","--worktree","--pathspec-from-file=-","--pathspec-file-nul",input=pathspec)
            require(sorted(git("diff","--cached","--name-only","-z").decode().split("\0")[:-1])==paths,"Integration changed other files")
            for p in paths: require(git("ls-files","--stage","--",p)==git("ls-files","--stage","--",p,cwd=work),"Integrated index mismatch: "+p)
            git("diff","--quiet")
            git("-c","user.name=github-actions[bot]","-c","user.email=41898282+github-actions[bot]@users.noreply.github.com","commit","--no-verify","-m","Adopt exact qualified 72-lesson release batch (410 lessons)")
            commit=git("rev-parse","HEAD").decode().strip()
            require(git("rev-parse","HEAD^").decode().strip()==head,"Parent mismatch")
            require(not git("status","--porcelain=v1","--untracked-files=all"),"Dirty integrated tree")
            # Non-force update refuses divergent review branch. Main is never targeted.
            git("push","origin","HEAD:refs/heads/publication/p1-review-handoff")
            with open(os.environ["GITHUB_OUTPUT"],"a") as out: out.write("commit="+commit+"\n")
            print(json.dumps({"commit":commit,"parent":head,"source":SOURCE,"target":410,"paths":465,"patchSha256":PATCH,"humanReview":False,"productionDeployed":False}))
        finally:
            git("worktree","remove","--force",str(work))
if __name__=="__main__": main()
