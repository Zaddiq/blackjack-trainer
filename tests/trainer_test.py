import pathlib
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parent.parent
with sync_playwright() as pw:
    b=pw.chromium.launch(); p=b.new_page(viewport={"width":390,"height":700}); errors=[]; p.on("pageerror",lambda e:errors.append(str(e)))
    p.goto((ROOT/"index.html").as_uri())
    r=p.evaluate("""()=>{const S=Strategy,f=(k,h)=>S.best(S.ALL.find(x=>x.key===k),h);
      const bad=S.ALL.filter(x=>{const c=S.cards(x);const t=S.total(c.hand);return x.kind==="hard"?(t.soft||t.t!==x.v||c.hand[0].r===c.hand[1].r):x.kind==="soft"?(!t.soft||t.t!==11+x.v):c.hand[0].r!==c.hand[1].r}).length;
      const st={n:0,due:[],last:null}; S.record(st,"H16-10",false); let back=-1; for(let i=0;i<5;i++){const x=S.next(st,"all"); if(x.key==="H16-10"){back=i;break} S.record(st,x.key,true)}
      S.record(st,"H16-10",true); S.record(st,"H16-10",true);
      return [S.ALL.length,bad,back,st.due.length,f("H16-10",1),f("H12-2",1),f("H11-A",1),f("H11-A",0),f("S7-2",1),f("S7-2",0),f("S8-6",1),f("P8-10",1),f("P5-6",1),f("P10-6",1),f("P4-5",1)]}""")
    assert r==[330,0,3,0,"hit","hit","double","hit","double","stand","double","split","double","stand","split"],r
    for i in range(30):
        p.wait_for_function("!document.querySelector('#hit').disabled")
        p.click("#hit")
        if p.is_visible("#next"):
            box=p.locator("#next").bounding_box(); assert box["y"]+box["height"]<=700,"Next must be on screen"
            if i<29: p.click("#next")
        else: p.wait_for_function("!document.querySelector('#hit').disabled")
    assert "to review" in p.inner_text("#score")
    if not p.is_visible("#next"): p.wait_for_timeout(800)
    p.screenshot(path="/tmp/claude-0/-home-claude/dc24395b-32cf-5657-80e4-9faad827ef33/scratchpad/bj.png")
    p.select_option("#focus","missed"); p.reload(); assert p.input_value("#focus")=="missed"
    assert not errors,errors
    print("trainer_test passed"); b.close()
