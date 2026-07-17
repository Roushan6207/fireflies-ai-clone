import urllib.request
import urllib.error
import json
import sys

BASE_URL = "http://127.0.0.1:8000/api"

def make_request(method, url, data=None):
    headers = {'Content-Type': 'application/json'}
    req_data = json.dumps(data).encode('utf-8') if data else None
    req = urllib.request.Request(url, data=req_data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=5) as response:
            return response.status, response.read().decode('utf-8')
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode('utf-8')
    except Exception as e:
        return 500, str(e)

def print_result(name, status, text):
    if status in (200, 201):
        print(f"[OK] {name}: {status}")
        return True
    else:
        print(f"[FAIL] {name}: {status} - {text}")
        return False

def run_tests():
    success = True
    
    # 1. Create a meeting
    payload = {
        "title": "Test API Meeting",
        "date": "2024-01-01T10:00:00Z",
        "duration_seconds": 1800,
        "source": "upload",
        "host_id": 1
    }
    status, text = make_request('POST', f"{BASE_URL}/meetings", payload)
    success &= print_result("POST /meetings", status, text)
    if status not in (200, 201): return
    
    meeting_id = json.loads(text)["id"]

    # 2. Get the meeting
    status, text = make_request('GET', f"{BASE_URL}/meetings/{meeting_id}")
    success &= print_result(f"GET /meetings/{meeting_id}", status, text)

    # 3. List meetings
    status, text = make_request('GET', f"{BASE_URL}/meetings")
    success &= print_result("GET /meetings", status, text)

    # 4. Update the meeting
    status, text = make_request('PUT', f"{BASE_URL}/meetings/{meeting_id}", {"title": "Updated Test API Meeting"})
    success &= print_result(f"PUT /meetings/{meeting_id}", status, text)

    # 5. Get transcript
    status, text = make_request('GET', f"{BASE_URL}/meetings/{meeting_id}/transcript")
    success &= print_result(f"GET /meetings/{meeting_id}/transcript", status, text)

    # 6. Get summary
    status, text = make_request('GET', f"{BASE_URL}/meetings/{meeting_id}/summary")
    if status == 404:
        print(f"[OK] GET /meetings/{meeting_id}/summary: 404 (Expected for new meeting)")
    else:
        print(f"[FAIL] GET /meetings/{meeting_id}/summary: {status} - {text}")
        success = False

    # 7. List action items
    status, text = make_request('GET', f"{BASE_URL}/meetings/{meeting_id}/action-items")
    success &= print_result(f"GET /meetings/{meeting_id}/action-items", status, text)

    # 8. Create action item
    ai_payload = {
        "text": "Fix tests",
        "assignee_name": "Test User",
        "is_completed": False
    }
    status, text = make_request('POST', f"{BASE_URL}/meetings/{meeting_id}/action-items", ai_payload)
    success &= print_result(f"POST /meetings/{meeting_id}/action-items", status, text)
    ai_id = json.loads(text).get("id") if status in (200, 201) else None

    if ai_id:
        # 9. Edit action item
        status, text = make_request('PUT', f"{BASE_URL}/meetings/{meeting_id}/action-items/{ai_id}", {"text": "Fixed tests", "assignee_name": "Test User 2"})
        success &= print_result(f"PUT /meetings/{meeting_id}/action-items/{ai_id}", status, text)

        # 10. Toggle action item (using PUT since we replaced PATCH)
        status, text = make_request('PUT', f"{BASE_URL}/meetings/{meeting_id}/action-items/{ai_id}", {"is_completed": True, "text": "Fixed tests", "assignee_name": "Test User 2"})
        success &= print_result(f"PUT (Toggle) /meetings/{meeting_id}/action-items/{ai_id}", status, text)

        # 11. Delete action item
        status, text = make_request('DELETE', f"{BASE_URL}/meetings/{meeting_id}/action-items/{ai_id}")
        success &= print_result(f"DELETE /meetings/{meeting_id}/action-items/{ai_id}", status, text)

    # 12. Delete meeting
    status, text = make_request('DELETE', f"{BASE_URL}/meetings/{meeting_id}")
    success &= print_result(f"DELETE /meetings/{meeting_id}", status, text)

    if success:
        print("\n[SUCCESS] All tests passed!")
        sys.exit(0)
    else:
        print("\n[ERROR] Some tests failed.")
        sys.exit(1)

if __name__ == "__main__":
    run_tests()
