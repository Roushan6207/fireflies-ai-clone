from app.database import SessionLocal
from app.models.meeting import Meeting

try:
    db = SessionLocal()
    meetings = db.query(Meeting).all()
    for m in meetings:
        print(m.id, m.title, m.source, type(m.source))
except Exception as e:
    import traceback
    traceback.print_exc()
