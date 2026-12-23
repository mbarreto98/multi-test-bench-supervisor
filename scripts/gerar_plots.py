"""
Geração de figuras para a monografia:
"Sistema de Controle e Automação de Carga para Motores de Indução Trifásico"

Projeto Integrador 6º Semestre — Eletrônica Industrial
Centro Universitário SENAI São Paulo — Campus Vila Mariana

Execução: python gerar_plots.py
Saída: 5 arquivos PNG em alta resolução (300 dpi) no diretório atual.
"""

import numpy as np
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.patches import FancyArrowPatch

# ============================================================
# Configuração global de estilo
# ============================================================
plt.rcParams.update({
    "font.family": "serif",
    "font.size": 11,
    "axes.titlesize": 13,
    "axes.labelsize": 12,
    "legend.fontsize": 10,
    "figure.dpi": 150,
    "savefig.dpi": 300,
    "savefig.bbox": "tight",
    "axes.grid": True,
    "grid.alpha": 0.3,
})

DPI = 300
OUTPUT_DIR = "."


# ============================================================
# FIGURA 1 — Curva V/f do Controle Escalar
# ============================================================
def plot_curva_vf():
    """
    Relação tensão/frequência constante para manutenção do fluxo
    magnético (Φ ≈ V/f). Região linear até 60 Hz (frequência nominal)
    e região de enfraquecimento de campo acima de 60 Hz.
    """
    f = np.linspace(0, 90, 1000)
    V_nom = 380          # Tensão nominal trifásica (V)
    f_nom = 60           # Frequência nominal (Hz) — rede brasileira
    V_boost = 15         # Tensão de boost em 0 Hz (~4% de V_nom)

    # Região linear com boost + região de enfraquecimento de campo
    V = np.where(
        f <= f_nom,
        V_boost + (V_nom - V_boost) / f_nom * f,
        V_nom
    )

    fig, ax = plt.subplots(figsize=(9, 5.5))

    ax.plot(f, V, color="#1f4e79", linewidth=2.5, label="Tensão aplicada $V(f)$")

    # Linhas de referência
    ax.axvline(x=f_nom, color="#c0392b", linestyle="--", linewidth=1, alpha=0.7)
    ax.axhline(y=V_nom, color="#7f8c8d", linestyle=":", linewidth=1, alpha=0.5)

    # Anotações das regiões
    ax.annotate(
        "Região de Fluxo\nConstante ($\\Phi \\approx V/f$)",
        xy=(30, 210), fontsize=11, ha="center",
        bbox=dict(boxstyle="round,pad=0.4", fc="#d5e8d4", ec="#82b366", alpha=0.9),
    )
    ax.annotate(
        "Enfraquecimento\nde Campo",
        xy=(75, 340), fontsize=11, ha="center",
        bbox=dict(boxstyle="round,pad=0.4", fc="#f8d7da", ec="#c0392b", alpha=0.9),
    )
    ax.annotate(
        "$f_{nom}$ = 60 Hz",
        xy=(60, 10), fontsize=10, color="#c0392b", ha="center",
    )
    ax.annotate(
        "$V_{boost}$",
        xy=(1.5, V_boost + 8), fontsize=9, color="#7f8c8d",
    )

    ax.set_xlabel("Frequência (Hz)")
    ax.set_ylabel("Tensão de Saída (V)")
    ax.set_title("Curva V/f — Controle Escalar do Motor Teste")
    ax.set_xlim(0, 90)
    ax.set_ylim(0, 430)
    ax.legend(loc="lower right")

    fig.savefig(f"{OUTPUT_DIR}/fig_curva_vf.png", dpi=DPI)
    plt.close(fig)
    print("  [OK] fig_curva_vf.png")


# ============================================================
# FIGURA 2 — Mapa de Quadrantes Torque × Velocidade
# ============================================================
def plot_quadrantes():
    """
    Quatro quadrantes de operação de uma máquina elétrica.
    Motor Teste opera no Q1 (motoring).
    Motor Freio opera no Q2 (frenagem regenerativa).
    """
    fig, ax = plt.subplots(figsize=(9, 7))

    # Eixos cartesianos
    ax.axhline(y=0, color="black", linewidth=1.2)
    ax.axvline(x=0, color="black", linewidth=1.2)

    # ---- Regiões dos quadrantes (preenchimento) ----
    # Q1 — Motor Teste (motoring)
    q1 = mpatches.FancyBboxPatch(
        (0.02, 0.02), 0.95, 0.95,
        boxstyle="round,pad=0.02", facecolor="#d5e8d4", edgecolor="#82b366",
        alpha=0.5, linewidth=2, transform=ax.transAxes, zorder=0,
    )
    # Usar fill_between para as regiões
    speed_pos = np.linspace(0, 1800, 200)
    speed_neg = np.linspace(-1800, 0, 200)

    # Q1: +velocidade, +torque (Motor Teste - Motoring)
    ax.fill_between(speed_pos, 0, 120, color="#d5e8d4", alpha=0.45)
    # Q2: +velocidade, -torque (Motor Freio - Frenagem Regenerativa)
    ax.fill_between(speed_pos, -120, 0, color="#dae8fc", alpha=0.45)
    # Q3: -velocidade, -torque
    ax.fill_between(speed_neg, -120, 0, color="#f5f5f5", alpha=0.4)
    # Q4: -velocidade, +torque
    ax.fill_between(speed_neg, 0, 120, color="#f5f5f5", alpha=0.4)

    # ---- Curvas de operação ----
    # Motor Teste: curva torque vs velocidade (característica do MIT)
    n_mt = np.linspace(0, 1750, 300)
    T_mt = 100 * (1 - (n_mt / 1800) ** 2) ** 0.5  # perfil simplificado
    ax.plot(n_mt, T_mt, color="#2e7d32", linewidth=2.5, label="Motor Teste (V/f — Q1)")

    # Motor Freio: torque negativo (frenagem regenerativa)
    n_mf = np.linspace(200, 1750, 300)
    T_mf = -80 * np.ones_like(n_mf)  # torque constante imposto
    ax.plot(n_mf, T_mf, color="#1565c0", linewidth=2.5, label="Motor Freio (VVW — Q2)")

    # Ponto de operação
    ax.plot(1750, 58, "o", color="#c0392b", markersize=10, zorder=5)
    ax.annotate(
        "Ponto de\nOperação Nominal",
        xy=(1750, 58), xytext=(1250, 90),
        fontsize=10, color="#c0392b",
        arrowprops=dict(arrowstyle="->", color="#c0392b", lw=1.5),
        bbox=dict(boxstyle="round,pad=0.3", fc="white", ec="#c0392b", alpha=0.9),
    )

    # ---- Rótulos dos quadrantes ----
    props = dict(fontsize=12, fontweight="bold", ha="center", va="center")
    ax.text(900, 105, "Q1 — Motoring", color="#2e7d32", **props)
    ax.text(900, -105, "Q2 — Frenagem\nRegenerativa", color="#1565c0", **props)
    ax.text(-900, -105, "Q3", color="#999999", fontsize=11, ha="center")
    ax.text(-900, 105, "Q4", color="#999999", fontsize=11, ha="center")

    # ---- Seta de energia regenerada ----
    ax.annotate(
        "Energia → Banco\nde Resistores",
        xy=(1400, -80), xytext=(1400, -55),
        fontsize=9, ha="center", color="#1565c0", fontstyle="italic",
        arrowprops=dict(arrowstyle="->", color="#1565c0", lw=1.2),
    )

    ax.set_xlabel("Velocidade (RPM)")
    ax.set_ylabel("Torque (%)")
    ax.set_title("Mapa de Quadrantes — Operação do Dinamômetro Virtual")
    ax.set_xlim(-1800, 1800)
    ax.set_ylim(-130, 130)
    ax.legend(loc="upper left", framealpha=0.95)

    fig.savefig(f"{OUTPUT_DIR}/fig_quadrantes.png", dpi=DPI)
    plt.close(fig)
    print("  [OK] fig_quadrantes.png")


# ============================================================
# FIGURA 3 — Curva de Proteção Térmica I×t
# ============================================================
def plot_ixt():
    """
    Curva de imagem térmica (proteção por sobrecarga).
    Modelo: t_trip = τ_th / ((I/In)² − 1)
    onde τ_th é a constante de tempo térmica do motor.
    """
    I_ratio = np.linspace(1.05, 8.0, 1000)  # I/In
    tau_th = 300  # constante de tempo térmica típica (s)

    t_trip = tau_th / (I_ratio ** 2 - 1)

    fig, ax = plt.subplots(figsize=(9, 6))

    ax.loglog(I_ratio, t_trip, color="#c0392b", linewidth=2.5, label="Curva de Desarme $I \\times t$")

    # Região segura (abaixo da curva)
    ax.fill_between(I_ratio, 0.1, t_trip, color="#d5e8d4", alpha=0.3, label="Região de Operação Segura")
    # Região de desarme (acima da curva)
    ax.fill_between(I_ratio, t_trip, 1e5, color="#f8d7da", alpha=0.3, label="Região de Desarme Térmico")

    # Linhas de referência
    ax.axvline(x=1.0, color="#7f8c8d", linestyle=":", linewidth=1, alpha=0.5)
    ax.axvline(x=1.15, color="#e67e22", linestyle="--", linewidth=1, alpha=0.7)

    # Anotações
    ax.annotate(
        "Corrente Nominal\n$I/I_n = 1{,}0$",
        xy=(1.0, 500), fontsize=9, color="#7f8c8d", ha="center",
    )
    ax.annotate(
        "Fator de Serviço\n$I/I_n = 1{,}15$",
        xy=(1.15, 80), xytext=(1.8, 200),
        fontsize=9, color="#e67e22",
        arrowprops=dict(arrowstyle="->", color="#e67e22", lw=1.2),
    )
    ax.annotate(
        "Sobrecarga severa\n(desarme rápido)",
        xy=(5.0, 1.5), fontsize=10, ha="center",
        bbox=dict(boxstyle="round,pad=0.3", fc="#f8d7da", ec="#c0392b", alpha=0.9),
    )

    ax.set_xlabel("Corrente Normalizada ($I / I_n$)")
    ax.set_ylabel("Tempo até Desarme (s)")
    ax.set_title("Curva de Proteção Térmica — Função Imagem Térmica ($I \\times t$)")
    ax.set_xlim(1.0, 8.0)
    ax.set_ylim(0.5, 1e4)
    ax.legend(loc="upper right", framealpha=0.95)

    fig.savefig(f"{OUTPUT_DIR}/fig_curva_ixt.png", dpi=DPI)
    plt.close(fig)
    print("  [OK] fig_curva_ixt.png")


# ============================================================
# FIGURA 4 — Simulação da Resposta ao Degrau (Malha PID)
# ============================================================
def simular_pid(Kp, Ki, Kd, setpoint, dt, t_total,
                wn=1.8, zeta=0.35, K_planta=0.055):
    """
    Simulação discreta de um controlador PID em malha fechada.

    Planta: modelo de segunda ordem (inércia mecânica + dinâmica elétrica)
        ÿ + 2ζωₙẏ + ωₙ²y = ωₙ²·K·u

      - wn:       frequência natural (rad/s)
      - zeta:     fator de amortecimento
      - K_planta: ganho estático (torque % → corrente A)

    Retorna: vetores de tempo, saída (corrente) e ação de controle.
    """
    n_steps = int(t_total / dt)
    t = np.zeros(n_steps)
    y = np.zeros(n_steps)       # variável de processo (corrente do motor teste)
    dy = np.zeros(n_steps)      # derivada da saída
    u = np.zeros(n_steps)       # ação de controle (limite de torque do freio)
    e = np.zeros(n_steps)       # erro
    integral = 0.0

    for k in range(1, n_steps):
        t[k] = k * dt
        e[k] = setpoint - y[k - 1]

        # PID discreto
        integral += e[k] * dt
        derivada = (e[k] - e[k - 1]) / dt if k > 1 else 0.0
        u[k] = Kp * e[k] + Ki * integral + Kd * derivada

        # Saturação da ação de controle (0 a 100% de torque)
        u[k] = np.clip(u[k], 0, 100)

        # Anti-windup: se saturado, não acumular integrador
        if u[k] >= 100 or u[k] <= 0:
            integral -= e[k] * dt

        # Dinâmica da planta — segunda ordem (Euler)
        ddy = (wn ** 2) * (K_planta * u[k] - y[k - 1]) - 2 * zeta * wn * dy[k - 1]
        dy[k] = dy[k - 1] + ddy * dt
        y[k] = y[k - 1] + dy[k] * dt

        # Corrente não pode ser negativa
        if y[k] < 0:
            y[k] = 0
            dy[k] = 0

    return t, y, u


def plot_resposta_pid():
    """
    Resposta ao degrau do sistema em malha fechada.
    Set-point: 5 A (corrente nominal do motor teste — exemplo do contexto).
    Mostra overshoot, tempo de acomodação e erro em regime permanente.
    """
    dt = 0.02           # passo de simulação (s)
    t_total = 30.0      # duração (s)
    setpoint = 5.0      # corrente desejada (A)

    # Sintonia PID — resposta subamortecida com overshoot de ~12%
    Kp, Ki, Kd = 25.0, 6.0, 0.8
    t, y, u = simular_pid(Kp, Ki, Kd, setpoint, dt, t_total,
                          wn=4.0, zeta=0.2, K_planta=0.12)

    fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(10, 8), height_ratios=[3, 1.5],
                                    sharex=True, gridspec_kw={"hspace": 0.12})

    # ---- Gráfico superior: Corrente (variável de processo) ----
    ax1.plot(t, y, color="#1565c0", linewidth=2.2, label="Corrente do Motor Teste $I_{MT}(t)$")
    ax1.axhline(y=setpoint, color="#c0392b", linestyle="--", linewidth=1.5,
                label=f"Set-point = {setpoint:.1f} A")

    # Faixa de ±2% (critério de acomodação)
    banda_sup = setpoint * 1.02
    banda_inf = setpoint * 0.98
    ax1.fill_between(t, banda_inf, banda_sup, color="#c0392b", alpha=0.08,
                     label="Faixa de ±2%")

    # Detectar overshoot
    y_max = np.max(y)
    t_max = t[np.argmax(y)]
    overshoot_pct = (y_max - setpoint) / setpoint * 100

    # Detectar tempo de acomodação (±2%)
    settled = np.where(np.abs(y - setpoint) <= 0.02 * setpoint)[0]
    if len(settled) > 0:
        # Encontrar o último instante fora da faixa
        fora = np.where(np.abs(y - setpoint) > 0.02 * setpoint)[0]
        if len(fora) > 0:
            t_settle = t[fora[-1]]
        else:
            t_settle = 0
    else:
        t_settle = t_total

    ax1.annotate(
        f"Sobressinal: {overshoot_pct:.1f}%\n$I_{{max}}$ = {y_max:.2f} A",
        xy=(t_max, y_max), xytext=(t_max + 3, y_max + 0.3),
        fontsize=10,
        arrowprops=dict(arrowstyle="->", color="#2e7d32", lw=1.5),
        bbox=dict(boxstyle="round,pad=0.3", fc="#d5e8d4", ec="#2e7d32", alpha=0.9),
    )
    ax1.annotate(
        f"Tempo de acomodação\n$t_s$ ≈ {t_settle:.1f} s",
        xy=(t_settle, setpoint), xytext=(t_settle + 2, setpoint - 0.8),
        fontsize=10,
        arrowprops=dict(arrowstyle="->", color="#8e44ad", lw=1.5),
        bbox=dict(boxstyle="round,pad=0.3", fc="#e8daef", ec="#8e44ad", alpha=0.9),
    )

    ax1.set_ylabel("Corrente (A)")
    ax1.set_title("Simulação da Resposta ao Degrau — Malha PID em Malha Fechada")
    ax1.set_ylim(-0.3, setpoint * 1.5)
    ax1.legend(loc="right", framealpha=0.95)

    # ---- Gráfico inferior: Ação de controle (torque do freio) ----
    ax2.plot(t, u, color="#e67e22", linewidth=1.8, label="Limite de Torque do Freio (%)")
    ax2.set_xlabel("Tempo (s)")
    ax2.set_ylabel("Torque (%)")
    ax2.set_ylim(-5, 110)
    ax2.legend(loc="upper right", framealpha=0.95)

    fig.savefig(f"{OUTPUT_DIR}/fig_resposta_pid.png", dpi=DPI)
    plt.close(fig)
    print("  [OK] fig_resposta_pid.png")


# ============================================================
# FIGURA 5 — Comparação: Malha Aberta vs. Malha Fechada
# ============================================================
def plot_comparacao():
    """
    Compara a operação manual (malha aberta) com a automação PID (malha fechada).
    - Malha aberta: operador ajusta manualmente o freio em degraus irregulares.
    - Malha fechada: controlador PID ajusta continuamente.
    """
    dt = 0.02
    t_total = 60.0
    setpoint = 5.0
    n_steps = int(t_total / dt)
    t = np.linspace(0, t_total, n_steps)

    # ---- Malha Fechada (PID) — mesmos ganhos da Figura 4 ----
    Kp, Ki, Kd = 25.0, 6.0, 0.8
    t_pid, y_pid, _ = simular_pid(Kp, Ki, Kd, setpoint, dt, t_total,
                                   wn=4.0, zeta=0.2, K_planta=0.12)

    # ---- Malha Aberta (simulação de operador manual) ----
    # Modelo: o operador observa a corrente, espera, e ajusta o torque do freio
    # em degraus espaçados (a cada 8-15 s), com reação lenta e imprecisa.
    y_manual = np.zeros(n_steps)
    torque_manual = np.zeros(n_steps)
    np.random.seed(42)

    # Momentos de intervenção manual (irregulares, espaçados)
    ajustes = [0, 8, 16, 24, 33, 40, 48, 55]    # instantes (s)
    alvos   = [0, 15, 35, 60, 85, 70, 78, 82]    # torque imposto (%)

    for i in range(len(ajustes)):
        idx_ini = int(ajustes[i] / dt)
        idx_fim = int(ajustes[i + 1] / dt) if i + 1 < len(ajustes) else n_steps
        torque_manual[idx_ini:idx_fim] = alvos[i]

    # Dinâmica da planta (segunda ordem, mesmos parâmetros físicos)
    wn_m, zeta_m, K_m = 4.0, 0.2, 0.12
    dy_manual = np.zeros(n_steps)
    for k in range(1, n_steps):
        ddy = (wn_m ** 2) * (K_m * torque_manual[k] - y_manual[k - 1]) \
              - 2 * zeta_m * wn_m * dy_manual[k - 1]
        dy_manual[k] = dy_manual[k - 1] + ddy * dt
        y_manual[k] = y_manual[k - 1] + dy_manual[k] * dt
        if y_manual[k] < 0:
            y_manual[k] = 0
            dy_manual[k] = 0
    # Ruído de processo (vibração mecânica, variação de carga)
    y_manual += np.random.normal(0, 0.07, n_steps)

    fig, ax = plt.subplots(figsize=(11, 6))

    ax.plot(t, y_manual, color="#e67e22", linewidth=1.5, alpha=0.85,
            label="Malha Aberta (operação manual)")
    ax.plot(t_pid, y_pid, color="#1565c0", linewidth=2.2,
            label="Malha Fechada (controle PID)")
    ax.axhline(y=setpoint, color="#c0392b", linestyle="--", linewidth=1.5,
               label=f"Set-point = {setpoint:.1f} A")

    # Faixa de ±5% aceitável
    banda_sup = setpoint * 1.05
    banda_inf = setpoint * 0.95
    ax.fill_between(t, banda_inf, banda_sup, color="#c0392b", alpha=0.06,
                    label="Faixa aceitável (±5%)")

    # Anotações
    ax.annotate(
        "Ajustes manuais\nirregulares do operador",
        xy=(18, y_manual[int(18 / dt)]), xytext=(22, 2.0),
        fontsize=10, color="#e67e22",
        arrowprops=dict(arrowstyle="->", color="#e67e22", lw=1.3),
        bbox=dict(boxstyle="round,pad=0.3", fc="#fdebd0", ec="#e67e22", alpha=0.9),
    )
    ax.annotate(
        "Estabilização\nautomática pelo PID",
        xy=(15, y_pid[int(15 / dt)]), xytext=(20, 6.5),
        fontsize=10, color="#1565c0",
        arrowprops=dict(arrowstyle="->", color="#1565c0", lw=1.3),
        bbox=dict(boxstyle="round,pad=0.3", fc="#dae8fc", ec="#1565c0", alpha=0.9),
    )

    # Indicar riscos térmicos na malha aberta
    # Encontrar onde a corrente manual ultrapassa o setpoint
    overshoot_zone = np.where(y_manual > setpoint * 1.15)[0]
    if len(overshoot_zone) > 0:
        for idx in overshoot_zone[::50]:  # pontuar alguns
            ax.plot(t[idx], y_manual[idx], "x", color="#c0392b", markersize=4, alpha=0.5)

    ax.set_xlabel("Tempo (s)")
    ax.set_ylabel("Corrente do Motor Teste (A)")
    ax.set_title("Comparação — Operação em Malha Aberta vs. Malha Fechada (PID)")
    ax.set_xlim(0, t_total)
    ax.set_ylim(-0.5, 7.5)
    ax.legend(loc="upper left", framealpha=0.95)

    fig.savefig(f"{OUTPUT_DIR}/fig_comparacao_malhas.png", dpi=DPI)
    plt.close(fig)
    print("  [OK] fig_comparacao_malhas.png")


# ============================================================
# Execução principal
# ============================================================
if __name__ == "__main__":
    print("Gerando figuras da monografia...\n")
    plot_curva_vf()
    plot_quadrantes()
    plot_ixt()
    plot_resposta_pid()
    plot_comparacao()
    print(f"\n5 figuras geradas com sucesso em '{OUTPUT_DIR}/'.")
    print("Resolução: 300 dpi (pronto para impressão).")
