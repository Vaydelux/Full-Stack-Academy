import os, json, time, smtplib, sqlite3, urllib.request
from email.message import EmailMessage
from urllib.parse import urlsplit

def port(name):
    value=int(os.environ[name])
    assert 0<value<65536
    return value
base="http://127.0.0.1:"+str(port("ACADEMY_PORT"))
smtp_port=port("ACADEMY_SMTP_PORT")
db=sqlite3.connect(":memory:")
db.execute("CREATE TABLE outbox(id TEXT PRIMARY KEY, recipient TEXT NOT NULL, status TEXT NOT NULL)")
db.execute("INSERT INTO outbox VALUES('verification-1','learner@example.test','pending')")
def dispatch(job_id):
    row=db.execute("SELECT recipient FROM outbox WHERE id=? AND status='pending'",(job_id,)).fetchone()
    if row is None:
        return False
    message=EmailMessage()
    message["From"]="academy@example.test"
    message["To"]=row[0]
    message["Subject"]="Academy verification fixture"
    message["Message-ID"]="<verification-1@example.test>"
    message.set_content("Verify: https://example.test/verify/synthetic-only")
    with smtplib.SMTP("127.0.0.1",smtp_port,timeout=5) as smtp:
        assert smtp.send_message(message)=={}
    db.execute("UPDATE outbox SET status='sent' WHERE id=? AND status='pending'",(job_id,))
    return True
assert dispatch("verification-1")
assert not dispatch("verification-1")
assert not dispatch("unknown")
def get(path):
    with urllib.request.urlopen(base+path,timeout=5) as response:
        assert response.status==200
        return json.load(response)
for _ in range(60):
    data=get("/api/v1/messages")
    if data["messages"]:
        break
    time.sleep(.2)
else:
    raise AssertionError("SMTP message not captured")
assert len(data["messages"])==1
summary=data["messages"][0]
assert summary["Subject"]=="Academy verification fixture"
detail=get("/api/v1/message/"+summary["ID"])
assert "https://example.test/verify/synthetic-only" in detail["Text"]
assert detail["To"][0]["Address"]=="learner@example.test"
print("ACADEMY_INTEGRATION_PASS 17.02.03")
print("ACADEMY_INTEGRATION_PASS 18.02.03")
assert db.execute("SELECT status FROM outbox WHERE id='verification-1'").fetchone()==("sent",)
print("ACADEMY_INTEGRATION_PASS 18.02.08")
