{
  const cfg = window.VEM_A_MIM || {};
  const zap = String(cfg.whatsapp || "").replace(/\D/g, "");
  const insta = cfg.instagram || "vemamimpresentes";
  const $ = id => document.getElementById(id);

  // [rótulo do botão, como aparece na mensagem]
  const quem = [["Mãe", "minha mãe"], ["Pai", "meu pai"], ["Meu amor", "meu amor"], ["Amiga ou amigo", "uma amizade"], ["Alguém da família", "alguém da família"], ["Cliente ou equipe", "cliente ou equipe"], ["Outra pessoa", "outra pessoa"]];
  const motivo = [["Aniversário", "aniversário"], ["Natal", "Natal"], ["Agradecimento", "agradecimento"], ["Nascimento", "nascimento"], ["Data comemorativa", "data comemorativa"], ["Pedido de desculpas", "pedido de desculpas"], ["Só por carinho", "só por carinho"]];

  const modelo = [["Flor e morango", "Flor e morango", "rosa"], ["Natal com caneca", "Natal com caneca", "natal"], ["Fim de expediente", "Fim de expediente", "happy"], ["Para clientes", "Para clientes", "clientes"], ["Quero algo diferente", "quero algo diferente"]];

  const desenhar = (nome, itens) => {
    $(nome).innerHTML = itens.map(([rotulo, valor], i) =>
      `<label><input type="radio" name="${nome}" id="${nome}-${i}" value="${valor}"><span>${rotulo}</span></label>`).join("");
  };
  desenhar("quem", quem);
  desenhar("motivo", motivo);
  desenhar("modelo", modelo);

  const form = $("pedido");
  const escolhido = nome => form.querySelector(`[name=${nome}]:checked`)?.value;

  const dataEscrita = () => {
    if (!$("data").value) return "";
    return new Date(`${$("data").value}T12:00:00`).toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "2-digit" });
  };
  const valorEscrito = () => {
    const v = $("valor").value.trim();
    return /^[\d.,]+$/.test(v) ? `até R$ ${v}` : v;
  };
  const agora = new Date();
  $("data").min = new Date(agora - agora.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  const montarMensagem = () => {
    const linhas = [
      ["Para", escolhido("quem")],
      ["Motivo", escolhido("motivo")],
      ["Cesta de referência", escolhido("modelo")],
      ["Data", dataEscrita()],
      ["Valor", valorEscrito()],
      ["Sobre a pessoa", $("gosto").value.trim()]
    ].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);
    return ["Oi, Vem a Mim! Quero montar uma cesta de presente.", ...linhas].join("\n");
  };

  const atualizar = () => {
    const texto = montarMensagem();
    $("mensagem").textContent = texto;
    if (zap) $("enviar").href = `https://wa.me/${zap}?text=${encodeURIComponent(texto)}`;
  };

  if (zap) {
    $("enviar").textContent = "Enviar pelo WhatsApp";
    $("aviso").textContent = "O WhatsApp abre com a mensagem pronta. É só enviar.";
  } else {
    $("enviar").href = `https://ig.me/m/${insta}`;
  }
  $("insta").href = `https://www.instagram.com/${insta}/`;
  $("insta").textContent = `@${insta}`;

  // Se o Pixel da Meta ou a tag do Google estiverem instalados, cada envio conta como contato.
  const registrar = () => {
    window.fbq?.("track", "Contact");
    window.gtag?.("event", "generate_lead", { method: zap ? "whatsapp" : "instagram" });
  };

  $("enviar").addEventListener("click", () => {
    registrar();
    if (zap) return;
    const falhou = () => { $("aviso").textContent = "Não deu para copiar sozinho. Selecione a mensagem acima, copie e cole no direct."; };
    if (!navigator.clipboard) return falhou();
    navigator.clipboard.writeText(montarMensagem())
      .then(() => { $("aviso").textContent = "Mensagem copiada. Agora é só colar no direct e enviar."; }, falhou);
  });

  // "Quero uma parecida" já deixa a cesta marcada no pedido.
  const marcar = (nome, valor) => {
    const campo = [...form.querySelectorAll(`[name=${nome}]`)].find(c => c.value === valor);
    if (campo) campo.checked = true;
    if (campo && nome === "modelo") $("mais").open = true;
  };
  // Tocar de novo na opção marcada desmarca.
  let antes = null;
  form.addEventListener("pointerdown", e => { antes = e.target.closest("label")?.querySelector("input[type=radio]:checked") || null; });
  form.addEventListener("click", e => {
    if (e.target.type !== "radio") return;
    if (e.target === antes) { e.target.checked = false; atualizar(); }
    antes = null;
  });
  document.querySelectorAll("[data-modelo]").forEach(link => link.addEventListener("click", () => {
    marcar("modelo", modelo.find(m => m[2] === link.dataset.modelo)?.[1]);
    if (link.dataset.quem) marcar("quem", link.dataset.quem);
    atualizar();
  }));

  const topo = cfg.aviso;
  if (topo?.texto && new Date() < new Date(`${topo.some}T00:00:00`)) {
    const faixa = $("aviso-topo"), link = faixa.querySelector("a");
    faixa.querySelector("span").textContent = topo.texto;
    link.textContent = topo.link;
    link.addEventListener("click", () => { marcar("motivo", topo.motivo); atualizar(); });
    faixa.hidden = false;
  }

  // Passada a data do aviso, a cesta e o motivo de Natal saem da página.
  if (topo?.motivo === "Natal" && new Date() >= new Date(`${topo.some}T00:00:00`)) {
    document.querySelector("[data-natal]").hidden = true;
    document.querySelector(".modelos").classList.add("tres");
    form.querySelectorAll('[value="Natal"],[value="Natal com caneca"]').forEach(c => { c.parentElement.hidden = true; });
  }

  // Menu do celular
  const botaoMenu = document.querySelector(".menu"), secoes = $("secoes");
  const abrirMenu = sim => { secoes.classList.toggle("aberto", sim); botaoMenu.setAttribute("aria-expanded", sim); botaoMenu.textContent = sim ? "Fechar" : "Menu"; };
  botaoMenu.addEventListener("click", () => abrirMenu(!secoes.classList.contains("aberto")));
  secoes.addEventListener("click", e => { if (e.target.closest("a")) abrirMenu(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && secoes.classList.contains("aberto")) { abrirMenu(false); botaoMenu.focus(); } });

  // Os vídeos só tocam quando a pessoa pede, e param ao sair da tela.
  const visiveis = new IntersectionObserver(itens => itens.forEach(({ target: v, isIntersecting }) => {
    if (!isIntersecting) v.pause();
  }), { threshold: .5 });
  document.querySelectorAll(".video").forEach(caixa => {
    const v = caixa.querySelector("video"), b = caixa.querySelector("button");
    v.addEventListener("play", () => { b.textContent = "Pausar"; });
    v.addEventListener("pause", () => { b.textContent = "Ver vídeo"; });
    b.addEventListener("click", () => {
      if (v.paused) v.play().catch(() => {});
      else v.pause();
    });
    visiveis.observe(v);
  });

  form.addEventListener("input", atualizar);
  form.addEventListener("submit", e => e.preventDefault());
  atualizar();
}
