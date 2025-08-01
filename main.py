from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.templating import Jinja2Templates
import uvicorn
import threading
import webview
import requests
from task.search_task import search_profile_task
from task.paginate_task import paginate_task
from task.readmail_task import read_mail_task
from task.login_task import login_task
from task.logout_task import logout_task
from pydantic import BaseModel
from typing import List
from fastapi.staticfiles import StaticFiles
from fastapi import FastAPI,Request, UploadFile, File, Query
from starlette.middleware.sessions import SessionMiddleware
import sys
import os
from collections import Counter

app = FastAPI()
API_HOST = "http://192.168.1.77"
app.add_middleware(SessionMiddleware, secret_key="your-secret-key-change-this")

class Api:
    def open_child_app(self, profile_id):
        webview.create_window(f"Profile {profile_id}", f"http://127.0.0.1:7000/read_mail_action/{profile_id}")


def get_base_path():
    if getattr(sys, 'frozen', False):
        return sys._MEIPASS
    else:
        return os.path.abspath(".")

def get_templates_path():
    return os.path.join(get_base_path(), 'templates')

def get_static_path():
    return os.path.join(get_base_path(), 'static')

templates = Jinja2Templates(directory=get_templates_path())
app.mount("/static", StaticFiles(directory=get_static_path()), name="static")

class SearchRequest(BaseModel):
    profileId: List[str]
    profileName: List[str]
    status: str
    dateRange: dict = None


@app.get("/", response_class=HTMLResponse)
def read_root(request: Request):
    return templates.TemplateResponse("login.html", {"request": request})
@app.get("/index", response_class=HTMLResponse)
def read_root(request: Request):
    return templates.TemplateResponse("main.html", {"request": request})

@app.post('/login__action')
async def login__action(request: Request):
    body = await request.json()
    username=body.get('username')
    password=body.get('password')
    return login_task(request, username, password)

@app.post('/logout__action')
async def logout__action(request: Request):
    return logout_task(request)

@app.post("/search__action")
async def search__action(request: SearchRequest):
    return await search_profile_task(request)

@app.get("/paginate_page/{page}")
async def paginate_page(request: Request, page:int, total:int = Query(20), limit:int = Query(20)):
    return await paginate_task(request, page)

@app.get("/get_profile", response_class=JSONResponse)
def get_profiles(limit: int = Query(4)):
    page = 1
    api_url = f"{API_HOST}/api/v1/profiles"
    headers = {'content-type': 'application/json'}
    status_list = []
    try:
        req = requests.get(url=api_url, headers=headers, timeout=10)
        req.raise_for_status()
        if req.status_code == 200:
            data = req.json()

            for profile in data:
                if profile.get('history') and len(profile['history']) > 0:
                    status_list.append(profile['history'][0].get('status', '').lower())
            status_counts = dict(Counter(status_list))
            
            # Chỉ trả về số lượng profile theo limit
            limited_data = data[:limit]
            
            return JSONResponse(
                content={
                    "total": len(data),
                    "page": page,
                    "limit": limit,
                    "data": limited_data,
                    "status_counts": status_counts
                }
            )
        else:
            return JSONResponse(content={"error": "Failed to fetch profiles"}, status_code=req.status_code)
    except requests.exceptions.RequestException as e:
        print(f"Error fetching profile data: {e}")
        return JSONResponse(content={"error": str(e)}, status_code=500)

@app.get("/read_mail_action/{id}", response_class=HTMLResponse)
def read_root(request: Request, id:str):
    data = read_mail_task(id)
    return templates.TemplateResponse(
        "detail.html",
        {
            "request": request,
            "emails": data.get("emails", [])
        }
    )


def start_server():
    uvicorn.run(app, host="127.0.0.1", port=7000)

if __name__ == '__main__':
    child_app_api = Api()
    server_thread = threading.Thread(target=start_server, daemon=True)
    server_thread.start()

    webview.create_window("FastAPI + PyWebview App", "http://127.0.0.1:7000",width=1400, height=1000, js_api=child_app_api)
    webview.start()
