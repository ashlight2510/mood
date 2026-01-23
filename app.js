(function () {
  "use strict";

  var PICK_URL = "https://pick.funnyfunny.cloud";
  var MOOD_PATH = "data/mood.json";
  var AMBIENT_PATH = "data/ambient.json";

  function getParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function loadJson(path) {
    return fetch(path).then(function (r) {
      if (!r.ok) throw new Error("fetch " + path);
      return r.json();
    });
  }

  /* ——— index: choices ——— */
  var choicesEl = document.getElementById("choices");
  if (choicesEl) {
    loadJson(MOOD_PATH)
      .then(function (data) {
        var choices = data.choices || [];
        choices.forEach(function (c) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.textContent = c.label;
          btn.dataset.id = c.id;
          btn.onclick = function () {
            if (c.id === "blank") {
              window.location.href = "quiet.html";
              return;
            }
            window.location.href = "play.html?type=" + encodeURIComponent(c.id);
          };
          choicesEl.appendChild(btn);
        });
      })
      .catch(function () {
        choicesEl.innerHTML = '<p style="color:#888; font-size:0.9rem;">잠시 후 다시 눌러줘.</p>';
      });
    return;
  }

  /* ——— play: result + action → pick ——— */
  var resultEl = document.getElementById("result");
  var actionBtn = document.getElementById("actionBtn");
  var bannerEl = document.getElementById("banner");
  if (resultEl && actionBtn) {
    var type = getParam("type");
    loadJson(MOOD_PATH)
      .then(function (data) {
        var results = (data.results || {})[type];
        if (!results || !results.length) {
          window.location.href = "index.html";
          return;
        }
        var actions = data.actions || [];
        var actionLabels = data.actionLabels || ["이쯤에서 다른 거"];
        var pickUrl = data.pickUrl || PICK_URL;

        var text = pick(results);
        var inner = resultEl.querySelector(".result-inner");
        if (inner) {
          inner.innerHTML = text;
        } else {
          resultEl.innerHTML = text;
        }

        var pool = [].concat(actionLabels, actions).filter(Boolean);
        actionBtn.textContent = pool.length ? pick(pool) : "이쯤에서 다른 거";
        actionBtn.onclick = function () {
          window.location.href = pickUrl;
        };

        if (bannerEl && data.banner) {
          bannerEl.textContent = data.banner;
        }
      })
      .catch(function () {
        window.location.href = "index.html";
      });
    return;
  }

  /* ——— quiet: ambient ——— */
  var quietEl = document.getElementById("quiet");
  var quietBg = document.getElementById("quietBg");
  var quietText = document.getElementById("quietText");
  if (quietEl && quietBg && quietText) {
    loadJson(AMBIENT_PATH)
      .then(function (data) {
        var list = data.ambient || [];
        var a = list.length ? pick(list) : { gradient: ["#e8eef4", "#d4dce6"], text: "아무 생각 하지 말 것" };
        var g = a.gradient || ["#e8eef4", "#d4dce6"];
        quietBg.style.background =
          "linear-gradient(135deg, " + (g[0] || "#e8eef4") + " 0%, " + (g[1] || "#d4dce6") + " 100%)";
        quietText.textContent = a.text || "아무 생각 하지 말 것";
      })
      .catch(function () {
        quietBg.style.background = "linear-gradient(135deg, #e8eef4 0%, #d4dce6 100%)";
        quietText.textContent = "아무 생각 하지 말 것";
      });
  }
})();
