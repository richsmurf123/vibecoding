
    const $ = (selector) => document.querySelector(selector);
    const svgNS = "http://www.w3.org/2000/svg";
    const shuffle = (items) => {
      const copy = [...items];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };
    const svgElement = (tag, attributes = {}, text = "") => {
      const element = document.createElementNS(svgNS, tag);
      Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
      if (text) element.textContent = text;
      return element;
    };
    function showLadder(names, winnerIndexes) {
      const board = $("#ladderBoard");
      board.replaceChildren();
      const count = names.length;
      const width = Math.max(560, count * 100);
      const top = 48;
      const rowGap = 30;
      const rows = 10;
      const bottom = top + rows * rowGap + 26;
      const x = (index) => 36 + index * (width - 72) / Math.max(1, count - 1);
      const rungs = Array.from({ length: rows }, () => {
        const candidates = shuffle(Array.from({ length: count - 1 }, (_, index) => index));
        const used = new Set();
        return candidates.filter((edge) => {
          if (used.has(edge) || used.has(edge + 1) || Math.random() > 0.38) return false;
          used.add(edge);
          used.add(edge + 1);
          return true;
        }).sort((a, b) => a - b);
      });
      const svg = svgElement("svg", { viewBox: `0 0 ${width} ${bottom + 12}`, role: "img", "aria-label": "참가자 사다리타기 결과" });
      names.forEach((_, index) => {
        svg.append(svgElement("line", { x1: x(index), y1: top, x2: x(index), y2: top + rows * rowGap, class: "rail" }));
      });
      rungs.forEach((edges, row) => edges.forEach((edge) => {
        const y = top + (row + 1) * rowGap;
        svg.append(svgElement("line", { x1: x(edge), y1: y, x2: x(edge + 1), y2: y, class: "rung" }));
      }));
      const destinations = names.map((_, start) => {
        let position = start;
        rungs.forEach((edges) => {
          if (edges.includes(position)) position++;
          else if (edges.includes(position - 1)) position--;
        });
        return position;
      });
      const winnerDestinations = new Set(shuffle(names.map((_, index) => index)).slice(0, winnerIndexes.length));
      const winners = new Set(destinations.flatMap((destination, index) => winnerDestinations.has(destination) ? [index] : []));
      names.forEach((name, start) => {
        let position = start;
        const points = [`${x(start)},${top}`];
        rungs.forEach((edges, row) => {
          const y = top + (row + 1) * rowGap;
          const previousPosition = position;
          if (edges.includes(position)) position++;
          else if (edges.includes(position - 1)) position--;
          points.push(`${x(previousPosition)},${y}`);
          if (position !== previousPosition) points.push(`${x(position)},${y}`);
        });
        const finalY = top + rows * rowGap;
        points.push(`${x(position)},${finalY + 10}`);
        svg.append(svgElement("path", { d: `M${points.join(" L")}`, class: winners.has(start) ? "path winner" : "path" }));
        svg.append(svgElement("text", { x: x(start), y: 22, class: "label" }, name));
        svg.append(svgElement("text", { x: x(position), y: bottom, class: winners.has(start) ? "outcome winner" : "outcome" }, winners.has(start) ? "당첨" : "다음 기회에"));
      });
      board.append(svg);
      board.hidden = false;
      return [...winners];
    }
    $("#pickButton").addEventListener("click", () => {
      const names = $("#participants").value.split(/\r?\n/).map((name) => name.trim()).filter(Boolean);
      const count = Number($("#pickCount").value);
      $("#error").textContent = "";
      $("#result").hidden = true;
      $("#ladderBoard").hidden = true;
      if (names.length < 1) { $("#error").textContent = "참가자 이름을 한 명 이상 입력해 주세요."; return; }
      if (names.length > 12) { $("#error").textContent = "사다리 표시를 위해 참가자는 최대 12명까지 입력해 주세요."; return; }
      if (!Number.isInteger(count) || count < 1 || count > names.length) { $("#error").textContent = `뽑을 인원은 1명부터 ${names.length}명까지 입력해 주세요.`; return; }
      const indexes = $("#method").value === "ladder"
        ? showLadder(names, names.slice(0, count))
        : shuffle(names.map((_, index) => index)).slice(0, count);
      const winnerList = $("#winnerList");
      winnerList.replaceChildren();
      indexes.forEach((index) => {
        const item = document.createElement("li");
        item.textContent = names[index];
        winnerList.append(item);
      });
      $("#result").hidden = false;
    });
  
