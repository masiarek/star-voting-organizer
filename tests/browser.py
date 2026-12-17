"""Exercise the loopback development server only. Use a disposable local database."""
from uuid import uuid4
from email import policy
from email.parser import BytesParser
from playwright.sync_api import sync_playwright, expect

base = "http://127.0.0.1:5173/"
api = base + "api/workspace"


def trial(engine, width):
    browser = engine.launch()
    ctx = browser.new_context(viewport={"width": width, "height": 840}, has_touch=width<500, is_mobile=width<500)
    page = ctx.new_page()
    page.set_default_timeout(9000)
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("request", lambda r: errors.append("Unexpected external request") if r.method == "POST" and not r.url.startswith(base) else None)

    def press(button):
        button.tap() if width<500 else button.click()

    def click(label):
        press(page.get_by_text(label, exact=True).first)

    def visible(text):
        expect(page.locator("body")).to_contain_text(text)
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), text

    def confirm(label):
        press(page.get_by_role("dialog").get_by_role("button", name=label, exact=True))

    assert ctx.request.get(api).status == 401
    page.goto(base)
    click("Sign in with ChatGPT")
    visible("Sign out")
    info = ctx.request.get(api).json()
    if not info["club"]:
        click("Create organizer profile")
    visible("New election")
    title = "Movie night " + uuid4().hex[:6]
    click("New election")
    click("Use snack example")
    page.locator("#question").fill(title)
    page.locator("#roster").fill("a@example.com\nA@example.com\n")
    click("Save draft")
    visible("Line 2 repeats line 1")
    assert page.locator("#question").input_value() == title
    page.locator("#roster").fill("a@example.com\nb@example.com\nc@example.com\n")
    click("Save draft")
    visible("Ready to open?")
    click("Sign out")
    visible("Sign in with ChatGPT")
    assert ctx.request.get(api).status == 401
    click("Sign in with ChatGPT")
    click(title)
    click("Open voting")
    confirm("Open voting")
    visible("Send 3 invitations")
    click("Send 3 invitations")
    confirm("Send 3 now")
    visible("Open email")
    press(page.locator("a.letter").first)
    visible("Open my ballot")
    click("Preview in an email app")
    with page.expect_download() as event:
        click("Save email (.eml)")
    mail = BytesParser(policy=policy.default).parsebytes(event.value.path().read_bytes())
    assert mail["To"] == "a@example.com"
    assert base + "#vote/" in mail.get_content() and title in mail.get_content()
    click("Open my ballot")
    visible("Review ballot")
    assert page.get_by_role("button", name="Review ballot").is_disabled()
    for i, mark in enumerate([5, 5, 0]):
        press(page.locator("fieldset").nth(i).locator("label").nth(mark))
    click("Review ballot")
    visible("Review your ballot")
    click("Edit scores")
    click("Review ballot")
    click("Cast ballot")
    visible("Ballot recorded")
    click("Manage election")
    visible("Remind 2 voters")
    click("Remind 2 voters")
    confirm("Send practice reminders")
    visible("Reminder")
    assert page.locator(".letter").count() == 2
    click("Manage election")
    visible("1 of 3 voted")
    current = next(e for e in ctx.request.get(api).json()["elections"] if e["title"] == title)
    assert "count" not in current and current["result"] is None
    assert [v["mail"] for v in current["voters"]] == [1, 2, 2]
    click("Close voting")
    confirm("Cancel")
    visible("Remind 2 voters")
    click("Close voting")
    confirm("Close voting now")
    visible("Automatic runoff")
    visible("Equal support")
    winner = page.locator(".results h2").inner_text()
    page.reload()
    visible(winner)
    click("Copy ballot")
    visible("The copy starts with no voters")
    assert page.locator("#roster").input_value() == ""
    click("Cancel")
    click("Remove election")
    confirm("Remove election")
    visible("New election")
    assert not any(e["title"] == title for e in ctx.request.get(api).json()["elections"])
    assert not errors, errors
    print(engine.name, width, "passed practice workflow")
    browser.close()


if __name__ == "__main__":
    with sync_playwright() as p:
        trial(p.chromium, 1320)
        trial(p.webkit, 375)
