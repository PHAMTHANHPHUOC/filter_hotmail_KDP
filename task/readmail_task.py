import json
from fastapi.responses import HTMLResponse
import requests


def read_mail_task(id):
    from main import templates 
    API_HOST = f"http://192.168.1.77/api/v1/profiles/list_mail/{id}"

    print(API_HOST)
    req = requests.get(API_HOST)
    if req.status_code != 200:
        print(f"API request failed with status code: {req.status_code}")
        return {"emails": []}
    data = req.json()
    print(f"API response data: {data}")

    # Parse chuỗi JSON trong list_mail
    try:
        list_mail_raw = data.get("list_mail", "[]")
        list_mail = json.loads(list_mail_raw)  # chuyển từ string -> list
    except Exception as e:
        print("Lỗi parse list_mail:", e)
        list_mail = []
    value = list_mail
    emails = []
    print(f"Processing {len(value)} emails")
    for i, mail in enumerate(value):
        print(f"Processing mail {i+1}: {mail}")
        try:
            # Safely access nested properties with fallbacks
            from_info = mail.get("from", {})
            email_address = from_info.get("emailAddress", {}) if isinstance(from_info, dict) else {}
            
            # Handle different possible structures for body content
            body_content = ""
            if "body" in mail and isinstance(mail["body"], dict):
                body_content = mail["body"].get("content", "")
            elif "body" in mail and isinstance(mail["body"], str):
                body_content = mail["body"]
            else:
                body_content = mail.get("body", "")
            
            emails.append({
                "gmail_name": email_address.get("name", "Unknown"),
                "gmail_email": email_address.get("address", "unknown@example.com"),
                "gmail_content": body_content,
                "gmail_ToName": "Phước",
                "gmail_ToEmail": "thanhphuocj3@gmail.com",
                "gmail_receivedDateTime": mail.get("receivedDateTime", ""),
                "gmail_sentDateTime": mail.get("sentDateTime", "12:20:28 25/07/2025"),
                "gmail_subject": mail.get("subject", "No Subject"),
            })
        except Exception as e:
            print(f"Error processing mail: {e}")
            # Add a fallback email entry
            emails.append({
                "gmail_name": "Unknown",
                "gmail_email": "unknown@example.com",
                "gmail_content": "Error processing email content",
                "gmail_ToName": "Phước",
                "gmail_ToEmail": "thanhphuocj3@gmail.com",
                "gmail_receivedDateTime": "",
                "gmail_sentDateTime": "12:20:28 25/07/2025",
                "gmail_subject": "Error",
            })

    return{"emails" : emails}
    