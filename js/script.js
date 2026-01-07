let alunos = JSON.parse(localStorage.getItem("alunos")) || [];

// SALVAR
function salvarAlunos() {
    localStorage.setItem("alunos", JSON.stringify(alunos));
}

// ADICIONAR ALUNO
function adicionarAluno() {
    const nome = document.getElementById("nomeAluno").value.trim();
    if (!nome) return alert("Digite o nome do aluno");

    alunos.push({ nome, treinos: [], metas: [] });
    salvarAlunos();
    atualizarSelects();
    mostrarHistorico();
    document.getElementById("nomeAluno").value = "";
    mostrarNotificacao(`✅ Aluno ${nome} cadastrado!`);
}

// ATUALIZAR SELECTS
function atualizarSelects() {
    const select = document.getElementById("selectAluno");
    const excluir = document.getElementById("selectExcluirAluno");

    select.innerHTML = "";
    excluir.innerHTML = "";

    alunos.forEach((aluno, index) => {
        select.add(new Option(aluno.nome, index));
        excluir.add(new Option(aluno.nome, index));
    });
}

// REGISTRAR TREINO
function registrarTreino() {
    const alunoIndex = document.getElementById("selectAluno").value;
    if (alunoIndex === "") return alert("Selecione um aluno");

    const categoria = document.getElementById("selectCategoria").value;
    const exercicio = document.getElementById("exercicio").value.trim();
    const peso = document.getElementById("peso").value;
    const series = document.getElementById("series").value;
    const reps = document.getElementById("reps").value;
    const data = new Date().toLocaleDateString("pt-BR");

    if (!exercicio || !peso || !series || !reps)
        return alert("Preencha todos os campos do treino");

    const treinos = alunos[alunoIndex].treinos;

    const treinoExistente = treinos.find(
        t => t.exercicio.toLowerCase() === exercicio.toLowerCase() &&
             t.categoria === categoria &&
             t.data === data
    );

    if (treinoExistente) {
        treinoExistente.peso = peso;
        treinoExistente.series = series;
        treinoExistente.reps = reps;
        mostrarNotificacao(`✏️ Treino ${exercicio} atualizado`);
    } else {
        treinos.push({ categoria, exercicio, peso, series, reps, data });
        mostrarNotificacao(`🏋️ Treino ${exercicio} registrado`);
    }

    verificarMeta(alunoIndex, exercicio);
    salvarAlunos();
    mostrarHistorico();
    limparCamposTreino();
}

// LIMPAR CAMPOS TREINO
function limparCamposTreino() {
    document.getElementById("exercicio").value = "";
    document.getElementById("peso").value = "";
    document.getElementById("series").value = "";
    document.getElementById("reps").value = "";
}

// SALVAR META
function salvarMeta() {
    const alunoIndex = document.getElementById("selectAluno").value;
    const exercicio = document.getElementById("metaExercicio").value.trim();
    const pesoMeta = parseFloat(document.getElementById("metaPeso").value);

    if (!exercicio || !pesoMeta) return alert("Preencha a meta corretamente");

    alunos[alunoIndex].metas.push({
        exercicio,
        pesoMeta,
        data: new Date().toLocaleDateString("pt-BR")
    });

    salvarAlunos();
    mostrarHistorico();
    document.getElementById("metaExercicio").value = "";
    document.getElementById("metaPeso").value = "";
    mostrarNotificacao(`🎯 Meta para ${exercicio} salva!`);
}

// OBTER META
function obterMeta(aluno, exercicio) {
    const metas = aluno.metas.filter(
        m => m.exercicio.toLowerCase() === exercicio.toLowerCase()
    );
    return metas.length ? metas[metas.length - 1] : null;
}

// VERIFICAR META
function verificarMeta(alunoIndex, exercicio) {
    const aluno = alunos[alunoIndex];
    const meta = obterMeta(aluno, exercicio);
    if (!meta) return;

    const treinos = aluno.treinos.filter(
        t => t.exercicio.toLowerCase() === exercicio.toLowerCase()
    );

    if (treinos.length === 0) return;

    const ultimo = treinos[treinos.length - 1];

    if (parseFloat(ultimo.peso) >= meta.pesoMeta) {
        ultimo.peso = meta.pesoMeta;
        aluno.metas = aluno.metas.filter(m => m !== meta);
        salvarAlunos();
        mostrarHistorico();
        mostrarNotificacao(`🏆 Parabéns ${aluno.nome}! Meta de ${meta.exercicio} atingida!`);
    }
}

// MOSTRAR HISTÓRICO
function mostrarHistorico() {
    const tbody = document.getElementById("historico");
    tbody.innerHTML = "";

    const alunoIndex = document.getElementById("selectAluno").value;
    const categoria = document.getElementById("selectCategoria").value;
    if (alunoIndex === "") return;

    const aluno = alunos[alunoIndex];

    aluno.treinos
        .filter(t => t.categoria === categoria)
        .forEach((t, idx) => {
            const meta = obterMeta(aluno, t.exercicio);
            const metaTexto = meta ? `${meta.pesoMeta}kg` : "-";

            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${aluno.nome}</td>
                <td>${t.categoria}</td>
                <td>${t.exercicio}</td>
                <td>${t.peso}</td>
                <td>${t.series}</td>
                <td>${t.reps}</td>
                <td>${t.data}</td>
                <td>${metaTexto}</td>
                <td>
                   <button class="excluir-treino" onclick="excluirTreino(${alunoIndex}, ${idx})">❌</button>
                </td>
            `;
            tbody.appendChild(row);
        });
}

// EXCLUIR TREINO INDIVIDUAL
function excluirTreino(alunoIndex, treinoIndex) {
    if (!confirm("Deseja excluir este treino?")) return;
    alunos[alunoIndex].treinos.splice(treinoIndex, 1);
    salvarAlunos();
    mostrarHistorico();
    mostrarNotificacao(`🗑️ Treino excluído`);
}

// APAGAR TREINO POR CATEGORIA
function apagarTreinoCategoria() {
    const alunoIndex = document.getElementById("selectAluno").value;
    const categoria = document.getElementById("selectApagarCategoria").value;

    if (alunoIndex === "") return;
    if (!confirm(`Deseja apagar TODOS os treinos da categoria ${categoria}?`)) return;

    alunos[alunoIndex].treinos = alunos[alunoIndex].treinos.filter(t => t.categoria !== categoria);
    salvarAlunos();
    mostrarHistorico();
    mostrarNotificacao(`🗑️ Todos os treinos da categoria ${categoria} apagados`);
}

// EXCLUIR ALUNO
function excluirAluno() {
    const index = document.getElementById("selectExcluirAluno").value;
    if (!confirm("Deseja realmente excluir este aluno?")) return;

    const nome = alunos[index].nome;
    alunos.splice(index, 1);
    salvarAlunos();
    atualizarSelects();
    mostrarHistorico();
    mostrarNotificacao(`❌ Aluno ${nome} excluído`);
}

// ABRIR TREINO NO OVERLAY COM BOTÃO VOLTAR
function abrirTreinoNoCelularCompleto(alunoIndex) {
    const aluno = alunos[alunoIndex];
    if (!aluno) return alert("Selecione um aluno válido");

    const overlay = document.getElementById("overlayFicha");
    const conteudo = document.getElementById("conteudoFicha");

    let html = `
        <div style="text-align:center; margin-bottom: 12px;">
            <img src="logo.png" alt="Logo Meu Treino" style="width:200px; max-width:50%; height:auto;">
        </div>
        <h1>Treino de ${aluno.nome}</h1>
    `;

    ["A","B","C","D","E"].forEach(categoria => {
        const treinosFiltrados = aluno.treinos.filter(t => t.categoria === categoria);
        if(treinosFiltrados.length > 0){
            html += `<h2>Treino ${categoria}</h2>`;
            treinosFiltrados.forEach(t => {
                const meta = obterMeta(aluno, t.exercicio);
                const metaTexto = meta ? `${meta.pesoMeta}kg` : "-";
                html += `
                    <div class="card-treino">
                        <div class="linha">
                            <span class="exercicio">${t.exercicio}</span>
                            <span class="meta">🎯 ${metaTexto}</span>
                        </div>
                        <div class="linha">
                            <span>🏋️ ${t.peso}kg</span>
                            <span>🔁 ${t.series} séries</span>
                            <span>🔂 ${t.reps} reps</span>
                        </div>
                        <div class="data">${t.data}</div>
                    </div>
                `;
            });
        }
    });

    html += `
        <footer style="text-align:center; font-size:12px; color:#6b7280; margin-top:20px; line-height:1.4;">
            Aplicação desenvolvida por <strong>Miqueias Soares da Silva</strong><br>
            CEO e Criador do App <strong>Meu Treino</strong>
        </footer>
    `;

    conteudo.innerHTML = html;
    overlay.style.display = "flex";
}

function fecharFicha() {
    document.getElementById("overlayFicha").style.display = "none";
}

// NOTIFICAÇÃO ANIMADA
function mostrarNotificacao(mensagem) {
    const div = document.createElement("div");
    div.textContent = mensagem;
    div.style.position = "fixed";
    div.style.top = "-50px";
    div.style.left = "50%";
    div.style.transform = "translateX(-50%)";
    div.style.background = "#83bd4e";
    div.style.color = "white";
    div.style.padding = "14px 24px";
    div.style.borderRadius = "12px";
    div.style.boxShadow = "0 8px 20px rgba(0,0,0,0.2)";
    div.style.fontWeight = "bold";
    div.style.zIndex = "1000";
    div.style.transition = "top 0.5s ease";
    document.body.appendChild(div);

    setTimeout(() => div.style.top = "20px", 50);
    setTimeout(() => {
        div.style.top = "-50px";
        setTimeout(() => div.remove(), 500);
    }, 2500);
}

// ENVIAR TREINO VIA WHATSAPP
function enviarWhatsAppPremium() {
    const alunoIndex = parseInt(document.getElementById("selectAluno").value);
    if (isNaN(alunoIndex)) return alert("Selecione um aluno");

    const aluno = alunos[alunoIndex];
    if (!aluno.treinos.length) return alert("Este aluno não possui treinos registrados");

    let treinoTexto = `💪 *Treino de ${aluno.nome}*\n\n`;

    ["A","B","C","D","E"].forEach(categoria => {
        const treinosFiltrados = aluno.treinos.filter(t => t.categoria === categoria);
        if (!treinosFiltrados.length) return;

        treinoTexto += `🏷️ *Treino ${categoria}*\n`;

        treinosFiltrados.forEach((t, i) => {
            const meta = obterMeta(aluno, t.exercicio);
            const metaStatus = meta 
                ? (parseFloat(t.peso) >= meta.pesoMeta ? '✅ Meta atingida' : '❌ Meta não atingida')
                : '❌ Meta não definida';
            const metaTexto = meta ? `🎯 Meta: ${meta.pesoMeta}kg | ${metaStatus}` : metaStatus;

            treinoTexto += `${i + 1}. *${t.exercicio}*\n`;
            treinoTexto += `   Peso: ${t.peso}kg | Séries: ${t.series} | Reps: ${t.reps}\n`;
            treinoTexto += `   ${metaTexto}\n`;
            treinoTexto += `   📅 ${t.data}\n\n`;
        });
    });

    treinoTexto += `📌 Boa sorte e bons treinos! 💪`;

    // Detecta se é mobile ou PC
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    // Usa link certo para cada caso
    const url = isMobile 
        ? "https://wa.me/?text=" + encodeURIComponent(treinoTexto) 
        : "https://web.whatsapp.com/send?text=" + encodeURIComponent(treinoTexto);

    window.open(url, "_blank");
}


// INIT
window.onload = () => {
    const logo = document.querySelector(".logo-destaque");
    setTimeout(() => {
        logo.style.opacity = 1;
        logo.style.transform = "translateY(0)";
    }, 100);

    atualizarSelects();
    mostrarHistorico();

    document.getElementById("btnEnviarWhatsapp").addEventListener("click", enviarWhatsAppPremium);
};
