"""Exercise the built app under a repository subpath or at a supplied URL."""

import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json
import os
import sys
from threading import Thread

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SUBPATH = "/ed3290-study-hub"
KEY = "ed3290.study-hub.v1"


class PagesHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.startswith(SUBPATH + "/"):
            self.path = self.path[len(SUBPATH):]
            return super().do_GET()
        self.send_error(404)

    def log_message(self, format, *args):
        pass


def exercise(browser, base, artifacts=None):
    context = browser.new_context(viewport={"width": 1440, "height": 960}, accept_downloads=True)
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("response", lambda response: errors.append(f"HTTP {response.status} {response.url}")
            if response.status >= 400 and response.url.startswith(base) else None)
    page.clock.install()

    def visit(path=""):
        page.goto(base + "#/" + path)

    visit()
    expect(page.get_by_role("heading", name="Công nghệ dạy học", exact=True)).to_be_visible()
    if artifacts:
        page.screenshot(path=artifacts / "dashboard.png", full_page=True, animations="disabled")
    page.get_by_role("button", name="Tìm bài học hoặc đề thi").click()
    page.get_by_role("textbox", name="Tên bài học hoặc đề thi").fill("mo phong")
    page.get_by_role("link", name="Minh họa, mô hình và mô phỏng", exact=False).click()
    expect(page.get_by_role("heading", name="Minh họa, mô hình và mô phỏng", exact=True)).to_be_visible()
    page.get_by_role("button", name="Đánh dấu hoàn thành").click()
    page.reload()
    expect(page.get_by_role("button", name="Đã hoàn thành · Bỏ đánh dấu")).to_be_visible()

    visit("gia-su/nen-tang")
    page.get_by_role("radio", name="Phương pháp", exact=True).check()
    page.get_by_role("button", name="Kiểm tra").click()
    expect(page.get_by_text("Chưa chính xác", exact=True)).to_be_visible()
    page.get_by_role("button", name="Làm lại").click()
    page.get_by_role("radio", name="Phương pháp", exact=True).check()
    page.get_by_role("button", name="Kiểm tra").click()
    page.get_by_role("button", name="Mở câu củng cố").click()
    expect(page.get_by_role("heading", name="Nhánh củng cố kiến thức", exact=False)).to_be_visible()
    page.get_by_role("radio", name="Công nghệ dạy học", exact=True).check()
    page.get_by_role("button", name="Kiểm tra").click()
    page.get_by_role("button", name="Quay lại câu chính").click()
    page.get_by_role("radio", name="Công nghệ", exact=True).check()
    page.get_by_role("button", name="Kiểm tra").click()
    page.get_by_role("button", name="Tiếp theo").click()
    page.get_by_role("radio", name="Sai", exact=True).check()
    page.get_by_role("button", name="Kiểm tra").click()
    page.get_by_role("button", name="Tiếp theo").click()
    page.get_by_role("radio", name="Công nghệ dạy học", exact=True).check()
    page.get_by_role("button", name="Kiểm tra").click()
    page.get_by_role("button", name="Tiếp theo").click()
    expect(page.get_by_role("button", name="Đối chiếu dàn ý")).to_be_disabled()
    page.get_by_role("textbox", name="Dàn ý của bạn").fill("Nêu khái niệm, phân tích phương pháp, phương tiện và kỹ năng.")
    page.get_by_role("button", name="Đối chiếu dàn ý").click()
    page.get_by_role("button", name="Hoàn thành bài").click()
    expect(page.get_by_role("heading", name="Đã hoàn thành phiên học")).to_be_visible()
    visit("loi-sai")
    expect(page.get_by_text("Lần chọn sai gần nhất:", exact=True)).to_be_visible()
    expect(page.get_by_text("Đã làm đúng lại", exact=True)).to_be_visible()

    visit("the")
    page.get_by_role("button", name="Lật xem đáp án").click()
    page.get_by_role("button", name="Đã nhớ", exact=True).click()
    expect(page.get_by_role("status")).to_contain_text("Lần ôn tiếp theo")
    page.get_by_label("Nhóm thẻ").select_option("known")
    expect(page.get_by_text("1/1 thẻ")).to_be_visible()

    visit("cau-hoi")
    expect(page.get_by_role("heading", name="210 câu hỏi")).to_be_visible()
    for label,kind,count in [("Loại câu hỏi","mc",100),("Loại câu hỏi","tf",50),("Loại câu hỏi","case",30),("Loại câu hỏi","essay",30)]:
        page.get_by_label(label).select_option(kind)
        expect(page.get_by_role("heading", name=f"{count} câu hỏi")).to_be_visible()
    page.get_by_label("Trạng thái").select_option("done")
    expect(page.get_by_role("heading", name="1 câu hỏi")).to_be_visible()

    visit("tinh-huong")
    page.get_by_role("link", name="LMS khóa học", exact=False).click()
    page.get_by_role("button", name="Đối chiếu dàn ý").click()
    expect(page.get_by_role("heading", name="Dàn ý tham khảo")).to_be_visible()
    visit("so-do/1")
    page.get_by_role("button", name="PTDH và cấu trúc ký hiệu", exact=False).click()
    page.get_by_role("button", name="Cấu trúc ký hiệu", exact=True).click()
    expect(page.get_by_role("heading", name="Cấu trúc ký hiệu", exact=True)).to_be_visible()
    page.get_by_role("link", name="Mở bài học", exact=True).click()
    expect(page.get_by_role("heading", name="PTDH và cấu trúc ký hiệu", exact=True)).to_be_visible()
    visit("cap-toc")
    page.get_by_text("Vai trò mô phỏng và trợ giúp của máy tính", exact=True).click()
    expect(page.get_by_role("link", name="Mở đề cũ").first).to_be_visible()

    visit("thi/de-cu-3")
    page.get_by_role("button", name="Bắt đầu làm bài").click()
    expect(page.get_by_role("timer")).to_contain_text("75:")
    page.get_by_role("textbox", name="Bài làm câu 1").fill("Phân biệt ba vai trò bằng ví dụ slide.")
    page.get_by_role("button", name="Câu sau").click()
    page.get_by_role("textbox", name="Bài làm câu 2").fill("Khóa học được xếp theo năm tiêu chí.")
    page.reload()
    expect(page.get_by_role("textbox", name="Bài làm câu 2")).to_have_value("Khóa học được xếp theo năm tiêu chí.")
    page.get_by_role("button", name="Nộp bài",exact=True).click()
    page.get_by_role("button", name="Xác nhận nộp").click()
    expect(page.get_by_role("heading", name="Điểm tự đánh giá")).to_be_visible()
    page.get_by_label("Câu 1, tiêu chí 1").select_option("1")
    expect(page.get_by_text("1/10", exact=True)).to_be_visible()

    visit("thi/luyen-01")
    page.get_by_role("button", name="Bắt đầu làm bài").click()
    page.get_by_role("textbox", name="Bài làm câu 1").fill("Bản nháp vẫn phải tồn tại khi hết giờ.")
    page.clock.fast_forward(90*60*1000+1000)
    expect(page.get_by_text("Tự nộp khi hết giờ", exact=False)).to_be_visible(timeout=8000)
    page.get_by_text("Bài làm của bạn", exact=True).first.click()
    expect(page.get_by_text("Bản nháp vẫn phải tồn tại khi hết giờ.", exact=True)).to_be_visible()

    visit("du-lieu")
    page.get_by_role("button", name="Chuyển giao diện tối").click()
    page.reload()
    expect(page.locator("html")).to_have_attribute("data-theme","dark")
    with page.expect_download() as event:
        page.get_by_role("button", name="Xuất tiến độ").click()
    exported = event.value.path()
    backup = json.loads(exported.read_text(encoding="utf-8"))
    assert len(backup["history"]) == 2 and len(backup["completed"]) == 2
    page.locator('input[type="file"]').set_input_files(str(exported))
    page.get_by_role("button", name="Xác nhận thay thế").click()
    expect(page.get_by_role("status")).to_contain_text("Đã khôi phục")
    assert not errors, errors
    print("Desktop: navigation, two completed lessons, guided retry, spaced review, question filters, cases, map, exam recovery, timeout, rubric, backup and theme.")
    context.close()

    mobile = browser.new_context(viewport={"width":390,"height":844}, has_touch=True, is_mobile=True, device_scale_factor=2)
    small = mobile.new_page()
    small.goto(base)
    expect(small.get_by_role("heading", name="Công nghệ dạy học", exact=True)).to_be_visible()
    assert small.evaluate("document.documentElement.scrollWidth <= innerWidth")
    if artifacts:
        small.screenshot(path=artifacts / "mobile.png", full_page=True, animations="disabled")
    small.get_by_role("button", name="Mở điều hướng").click()
    small.get_by_role("link", name="Thi thử", exact=True).click()
    expect(small.get_by_role("heading", name="Thi thử tự luận")).to_be_visible()
    assert small.evaluate("document.documentElement.scrollWidth <= innerWidth")
    print("Mobile 390 px: navigation, dashboard and exam list without horizontal overflow.")
    mobile.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", help="Optional published Pages URL")
    parser.add_argument("--artifacts", type=Path)
    parser.add_argument("--browser", default=os.environ.get("CHROMIUM_PATH"))
    args = parser.parse_args()
    if args.artifacts:
        args.artifacts.mkdir(parents=True,exist_ok=True)
    server = None
    if args.url:
        base = args.url.rstrip("/")+"/"
    else:
        if not (ROOT/"dist/index.html").exists():
            sys.exit("Run npm run build first.")
        server = ThreadingHTTPServer(("127.0.0.1",0), partial(PagesHandler,directory=ROOT/"dist"))
        Thread(target=server.serve_forever,daemon=True).start()
        base = f"http://127.0.0.1:{server.server_port}{SUBPATH}/"
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True, executable_path=args.browser)
            exercise(browser,base,args.artifacts)
    finally:
        if server:
            server.shutdown()
