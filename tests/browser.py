"""Offline smoke tests. Chromium and the Python Playwright package required."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    page = browser.new_page(viewport={"width": 1240, "height": 970})
    page.set_default_timeout(3000)
    page.route("https://**/*", lambda route: route.abort())
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.goto((Path(__file__).resolve().parents[1] / "index.html").as_uri())
    js = page.evaluate
    click = page.click
    assert js("U.length") == 153
    js("begin(U.findIndex(u=>u.id===62));moveStep(4)")
    page.fill("#retIn", "Ayer reservé una habitación.")
    click("#checkRet")
    js("moveStep(5)")
    page.fill("#useIn","Ayer")
    click("#checkUse")
    assert "incomplete" in page.inner_text("#useFb")
    js("moveStep(6)")
    assert "compare and answer again" in page.inner_text("#stage")
    js("moveStep(7)")
    click(".review")
    assert js("st.progress[62].success") == 0
    js("moveStep(5)")
    click('[data-tab="tutor"]')
    assert js("st.labs.tutor===undefined")
    page.fill("#tt-answer","Ayer")
    page.reload()
    assert page.input_value("#tt-answer") == "Ayer"
    click("#tt-form .primary")
    assert "1/5" not in page.inner_text("#tt-skills")
    for value in ["Caminamos hasta el hotel.", "Comieron en una terraza.", "¿Viviste una aventura?"]:
        page.fill("#tt-answer", value)
        click("#tt-form .primary")
    assert "3/4 matched" in page.inner_text("#tt-body")
    assert "Suggested focus: Tell your story" in page.input_value("#tt-prompt")
    click("#tt-focus0")
    page.fill("#tt-answer","Escribi un mensaje")
    click("#tt-form .primary")
    assert "accent" in page.inner_text(".tt-hint")
    page.reload()
    assert "accent" in page.inner_text(".tt-hint")
    click("#tt-form .primary")
    assert "Escribí un mensaje." in page.inner_text(".tt-model")
    click("#tt-unit")
    assert js("cur().id===67")
    click('[data-tab="tutor"]')
    click("#tt-next")
    page.set_viewport_size({"width":375, "height":800})
    assert js("document.querySelector('#tutor').scrollWidth <= document.querySelector('#tutor').clientWidth")
    for _ in range(4):
        page.fill("#tt-answer",js("TravelTutor.model(TravelTutor.current(st.labs.tutor))"))
        click("#tt-form .primary")
        click("#tt-next")
    assert js("st.labs.tutor.phase==='wait'")
    click("#tt-review")
    assert js("st.labs.tutor.phase==='wait'")
    js("st.labs.tutor.due=Date.now()-1;persist()")
    page.reload()
    click("#tt-review")
    assert js("st.labs.tutor.phase==='review'")
    js("begin(U.findIndex(u=>u.id===62))")
    assert page.input_value("#useIn")=="Ayer"
    assert js("st.progress[62].attempts===1")
    assert not errors, errors
    browser.close()
    print("Course, tutor, mobile, persistence and delayed review passed")
