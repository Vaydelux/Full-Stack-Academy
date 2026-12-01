export const solve=async db=>(await db.query("SELECT ST_Distance(a,b) degrees,ST_Distance(a::geography,b::geography) meters FROM points")).rows[0];
