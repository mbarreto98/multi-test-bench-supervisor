"""
Gera as 3 figuras de diagramas corrigidas para a monografia.
- Fig 1: Arquitetura geral do sistema (3 camadas)
- Fig 4: Topologia RS-485 daisy-chain
- Fig 5: Arquitetura MQTT Publish/Subscribe
"""
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch
import os

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DPI = 200


def fig1_arquitetura():
    """Arquitetura geral — 3 camadas funcionais."""
    fig, ax = plt.subplots(1, 1, figsize=(12, 7.5))
    ax.set_xlim(0, 12)
    ax.set_ylim(0, 8)
    ax.axis('off')
    fig.patch.set_facecolor('white')

    title = "Arquitetura Geral do Sistema — Três Camadas Funcionais"
    ax.text(6, 7.6, title, ha='center', va='top', fontsize=14, fontweight='bold')

    # --- CAMADA DE SUPERVISÃO (azul) ---
    sup = FancyBboxPatch((0.3, 0.3), 3.2, 6.8, boxstyle="round,pad=0.15",
                          facecolor='#DBEAFE', edgecolor='#3B82F6', linewidth=2)
    ax.add_patch(sup)
    ax.text(1.9, 6.85, "CAMADA DE SUPERVISÃO", ha='center', fontsize=10,
            fontweight='bold', color='#2563EB')

    # React SPA
    react = FancyBboxPatch((0.6, 4.5), 2.6, 2.0, boxstyle="round,pad=0.1",
                            facecolor='white', edgecolor='#2563EB', linewidth=1.5)
    ax.add_patch(react)
    ax.text(1.9, 5.9, "React 18 SPA", ha='center', fontsize=10, fontweight='bold')
    ax.text(1.9, 5.45, "(Vite + Tailwind CSS)", ha='center', fontsize=8, color='#555')
    ax.text(1.9, 4.95, "IHM: receita, comando\ne telemetria", ha='center', fontsize=8, color='#555')

    # Broker
    broker = FancyBboxPatch((0.6, 1.0), 2.6, 2.0, boxstyle="round,pad=0.1",
                             facecolor='white', edgecolor='#2563EB', linewidth=1.5)
    ax.add_patch(broker)
    ax.text(1.9, 2.6, "Broker MQTT local", ha='center', fontsize=10, fontweight='bold')
    ax.text(1.9, 2.1, "(Mosquitto)", ha='center', fontsize=9, color='#555')
    ax.text(1.9, 1.6, "on-premise", ha='center', fontsize=8, style='italic', color='#555')

    # Setas React <-> Broker
    ax.annotate('', xy=(1.9, 4.5), xytext=(1.9, 3.0),
                arrowprops=dict(arrowstyle='<->', color='#2563EB', lw=1.5))

    # --- CAMADA DE CONTROLE (laranja) ---
    ctrl = FancyBboxPatch((4.0, 1.5), 3.0, 5.0, boxstyle="round,pad=0.15",
                           facecolor='#FFF7ED', edgecolor='#F97316', linewidth=2)
    ax.add_patch(ctrl)
    ax.text(5.5, 6.25, "CAMADA DE CONTROLE", ha='center', fontsize=10,
            fontweight='bold', color='#EA580C')

    # Opta
    opta = FancyBboxPatch((4.3, 2.5), 2.4, 3.0, boxstyle="round,pad=0.1",
                           facecolor='#FEF3C7', edgecolor='#F97316', linewidth=1.5)
    ax.add_patch(opta)
    ax.text(5.5, 5.0, "CLP Arduino", ha='center', fontsize=10, fontweight='bold')
    ax.text(5.5, 4.55, "Opta WiFi", ha='center', fontsize=10, fontweight='bold')
    ax.text(5.5, 3.9, "Mestre Modbus RTU", ha='center', fontsize=8.5, color='#555')
    ax.text(5.5, 3.45, "Firmware C++ autônomo", ha='center', fontsize=8.5, color='#555')
    ax.text(5.5, 3.0, "Cliente MQTT", ha='center', fontsize=8.5, color='#555')

    # Setas Broker <-> Opta (MQTT)
    ax.annotate('', xy=(4.0, 3.5), xytext=(3.5, 3.5),
                arrowprops=dict(arrowstyle='<->', color='#2563EB', lw=1.5))
    ax.text(3.75, 3.95, "MQTT", ha='center', fontsize=8, fontweight='bold', color='#2563EB')
    ax.text(3.75, 3.65, "(TCP/IP)", ha='center', fontsize=7, color='#2563EB')

    # --- CAMADA DE CAMPO (verde) ---
    field = FancyBboxPatch((7.5, 0.3), 4.2, 6.8, boxstyle="round,pad=0.15",
                            facecolor='#DCFCE7', edgecolor='#22C55E', linewidth=2)
    ax.add_patch(field)
    ax.text(9.6, 6.85, "CAMADA DE CAMPO", ha='center', fontsize=10,
            fontweight='bold', color='#16A34A')

    # CFW300
    cfw300 = FancyBboxPatch((7.9, 5.0), 3.4, 1.4, boxstyle="round,pad=0.1",
                             facecolor='#BBF7D0', edgecolor='#22C55E', linewidth=1.5)
    ax.add_patch(cfw300)
    ax.text(9.6, 6.0, "Inversor CFW300", ha='center', fontsize=9.5, fontweight='bold')
    ax.text(9.6, 5.55, "(V/f — escalar)", ha='center', fontsize=8, color='#555')

    # CFW500
    cfw500 = FancyBboxPatch((7.9, 0.8), 3.4, 1.4, boxstyle="round,pad=0.1",
                             facecolor='#BBF7D0', edgecolor='#22C55E', linewidth=1.5)
    ax.add_patch(cfw500)
    ax.text(9.6, 1.8, "Inversor CFW500", ha='center', fontsize=9.5, fontweight='bold')
    ax.text(9.6, 1.35, "(VVW — torque)", ha='center', fontsize=8, color='#555')

    # Motores
    mt = FancyBboxPatch((8.2, 3.2), 1.2, 1.2, boxstyle="round,pad=0.1",
                         facecolor='#F3F4F6', edgecolor='#9CA3AF', linewidth=1)
    ax.add_patch(mt)
    ax.text(8.8, 3.95, "Motor", ha='center', fontsize=8.5, fontweight='bold')
    ax.text(8.8, 3.55, "Teste", ha='center', fontsize=8.5, fontweight='bold')

    mf = FancyBboxPatch((10.0, 3.2), 1.2, 1.2, boxstyle="round,pad=0.1",
                         facecolor='#F3F4F6', edgecolor='#9CA3AF', linewidth=1)
    ax.add_patch(mf)
    ax.text(10.6, 3.95, "Motor", ha='center', fontsize=8.5, fontweight='bold')
    ax.text(10.6, 3.55, "Freio", ha='center', fontsize=8.5, fontweight='bold')

    # Eixo comum
    ax.plot([9.4, 10.0], [3.8, 3.8], color='#6B7280', lw=2, linestyle='-')
    ax.text(9.7, 4.55, "eixo comum", ha='center', fontsize=7.5, style='italic', color='#6B7280')

    # Setas inversores -> motores
    ax.annotate('', xy=(8.8, 4.4), xytext=(9.6, 5.0),
                arrowprops=dict(arrowstyle='->', color='#22C55E', lw=1.5))
    ax.annotate('', xy=(10.6, 3.2), xytext=(9.6, 2.2),
                arrowprops=dict(arrowstyle='->', color='#22C55E', lw=1.5))

    # Banco de resistores
    br = FancyBboxPatch((8.0, 2.3), 1.5, 0.6, boxstyle="round,pad=0.05",
                         facecolor='#FECACA', edgecolor='#EF4444', linewidth=1)
    ax.add_patch(br)
    ax.text(8.75, 2.6, "Banco de\nresistores", ha='center', fontsize=7, color='#991B1B')

    ax.annotate('', xy=(8.75, 2.3), xytext=(9.6, 2.2),
                arrowprops=dict(arrowstyle='<-', color='#EF4444', lw=1))

    # Setas Opta <-> Inversores (Modbus)
    ax.annotate('', xy=(7.5, 4.0), xytext=(7.0, 4.0),
                arrowprops=dict(arrowstyle='<->', color='#EA580C', lw=1.5))
    ax.text(7.25, 4.55, "Modbus", ha='center', fontsize=8, fontweight='bold', color='#EA580C')
    ax.text(7.25, 4.25, "RTU", ha='center', fontsize=8, fontweight='bold', color='#EA580C')
    ax.text(7.25, 3.65, "(RS-485)", ha='center', fontsize=7, color='#EA580C')

    plt.tight_layout()
    out = os.path.join(SCRIPT_DIR, 'fig_arquitetura.png')
    fig.savefig(out, dpi=DPI, bbox_inches='tight', facecolor='white')
    plt.close(fig)
    print(f"  Gerada: {out}")


def fig4_rs485():
    """Topologia RS-485 daisy-chain."""
    fig, ax = plt.subplots(1, 1, figsize=(12, 5.5))
    ax.set_xlim(0, 12)
    ax.set_ylim(0, 5.5)
    ax.axis('off')
    fig.patch.set_facecolor('white')

    ax.text(6, 5.3, "Topologia do Barramento RS-485 em Daisy-Chain",
            ha='center', va='top', fontsize=14, fontweight='bold')
    ax.text(6, 4.85, "Cabo par trançado blindado  |  9600 bps, paridade par (Even), 1 Stop Bit",
            ha='center', fontsize=9, color='#555')

    # Opta WiFi
    opta = FancyBboxPatch((0.5, 2.5), 2.5, 1.8, boxstyle="round,pad=0.1",
                           facecolor='#FEF3C7', edgecolor='#F97316', linewidth=2)
    ax.add_patch(opta)
    ax.text(1.75, 3.75, "Opta WiFi", ha='center', fontsize=11, fontweight='bold')
    ax.text(1.75, 3.3, "(Mestre)", ha='center', fontsize=9, color='#555')

    # CFW300
    cfw300 = FancyBboxPatch((4.5, 2.5), 2.5, 1.8, boxstyle="round,pad=0.1",
                             facecolor='#DCFCE7', edgecolor='#22C55E', linewidth=2)
    ax.add_patch(cfw300)
    ax.text(5.75, 3.95, "CFW300", ha='center', fontsize=11, fontweight='bold')
    ax.text(5.75, 3.5, "(Escravo)", ha='center', fontsize=9, color='#555')
    ax.text(5.75, 3.05, "Node ID 1", ha='center', fontsize=9, fontweight='bold', color='#16A34A')

    # CFW500
    cfw500 = FancyBboxPatch((8.5, 2.5), 2.5, 1.8, boxstyle="round,pad=0.1",
                             facecolor='#DCFCE7', edgecolor='#22C55E', linewidth=2)
    ax.add_patch(cfw500)
    ax.text(9.75, 3.95, "CFW500", ha='center', fontsize=11, fontweight='bold')
    ax.text(9.75, 3.5, "(Escravo)", ha='center', fontsize=9, color='#555')
    ax.text(9.75, 3.05, "Node ID 2", ha='center', fontsize=9, fontweight='bold', color='#16A34A')

    # Linhas do barramento
    y_a = 2.0
    y_b = 1.5
    y_g = 1.0

    # Linha A (azul)
    ax.text(0.3, y_a, "A", ha='center', fontsize=10, fontweight='bold', color='#2563EB')
    ax.plot([0.5, 11.5], [y_a, y_a], color='#2563EB', lw=2.5)
    # Stubs
    for x in [1.75, 5.75, 9.75]:
        ax.plot([x, x], [y_a, 2.5], color='#2563EB', lw=1.5)
        ax.plot(x, y_a, 'o', color='#2563EB', markersize=5)

    # Linha B (vermelho)
    ax.text(0.3, y_b, "B", ha='center', fontsize=10, fontweight='bold', color='#DC2626')
    ax.plot([0.5, 11.5], [y_b, y_b], color='#DC2626', lw=2.5)
    for x in [1.75, 5.75, 9.75]:
        ax.plot([x, x], [y_b, 2.5], color='#DC2626', lw=1.5)
        ax.plot(x, y_b, 'o', color='#DC2626', markersize=5)

    # GND (cinza)
    ax.text(0.15, y_g, "GND", ha='center', fontsize=8, fontweight='bold', color='#6B7280')
    ax.plot([0.5, 11.5], [y_g, y_g], color='#6B7280', lw=1.5, linestyle='--')
    for x in [1.75, 5.75, 9.75]:
        ax.plot(x, y_g, 'o', color='#6B7280', markersize=4)

    # Resistores de terminação
    for x, label_x in [(0.5, 0.5), (11.5, 11.5)]:
        rect = FancyBboxPatch((x - 0.25, y_b - 0.1), 0.5, y_a - y_b + 0.2,
                               boxstyle="round,pad=0.02",
                               facecolor='#FECACA', edgecolor='#EF4444', linewidth=1)
        ax.add_patch(rect)

    ax.text(0.5, 0.35, "Resistor de\nterminação\n120 Ω", ha='center',
            fontsize=7.5, color='#991B1B')
    ax.text(11.5, 0.35, "Resistor de\nterminação\n120 Ω", ha='center',
            fontsize=7.5, color='#991B1B')

    plt.tight_layout()
    out = os.path.join(SCRIPT_DIR, 'fig_rs485.png')
    fig.savefig(out, dpi=DPI, bbox_inches='tight', facecolor='white')
    plt.close(fig)
    print(f"  Gerada: {out}")


def fig5_mqtt():
    """Arquitetura MQTT Publish/Subscribe."""
    fig, ax = plt.subplots(1, 1, figsize=(12, 5.5))
    ax.set_xlim(0, 12)
    ax.set_ylim(0, 5.5)
    ax.axis('off')
    fig.patch.set_facecolor('white')

    ax.text(6, 5.3, "Arquitetura Publish/Subscribe do Protocolo MQTT",
            ha='center', va='top', fontsize=14, fontweight='bold')

    # Tópicos
    ax.text(6, 4.7, "bench/recipe  |  bench/power  |  bench/setup",
            ha='center', fontsize=9, color='#2563EB', fontweight='bold')

    # React SPA
    react = FancyBboxPatch((0.5, 1.5), 3.0, 2.5, boxstyle="round,pad=0.1",
                            facecolor='#DBEAFE', edgecolor='#3B82F6', linewidth=2)
    ax.add_patch(react)
    ax.text(2.0, 3.55, "React SPA", ha='center', fontsize=11, fontweight='bold')
    ax.text(2.0, 2.9, "Publicador /", ha='center', fontsize=9.5, fontweight='bold')
    ax.text(2.0, 2.45, "Assinante", ha='center', fontsize=9.5, fontweight='bold')

    # Broker
    broker = FancyBboxPatch((4.5, 1.5), 3.0, 2.5, boxstyle="round,pad=0.1",
                             facecolor='#DCFCE7', edgecolor='#22C55E', linewidth=2)
    ax.add_patch(broker)
    ax.text(6.0, 3.55, "Broker MQTT", ha='center', fontsize=11, fontweight='bold')
    ax.text(6.0, 3.05, "(Mosquitto)", ha='center', fontsize=9.5, color='#555')
    ax.text(6.0, 2.4, "Roteia as mensagens", ha='center', fontsize=8.5, color='#555')
    ax.text(6.0, 2.0, "por tópico", ha='center', fontsize=8.5, color='#555')

    # Opta WiFi
    opta = FancyBboxPatch((8.5, 1.5), 3.0, 2.5, boxstyle="round,pad=0.1",
                           facecolor='#FFF7ED', edgecolor='#F97316', linewidth=2)
    ax.add_patch(opta)
    ax.text(10.0, 3.55, "Opta WiFi", ha='center', fontsize=11, fontweight='bold')
    ax.text(10.0, 2.9, "Publicador /", ha='center', fontsize=9.5, fontweight='bold')
    ax.text(10.0, 2.45, "Assinante", ha='center', fontsize=9.5, fontweight='bold')

    # Setas React -> Broker (publica)
    ax.annotate('', xy=(4.5, 3.3), xytext=(3.5, 3.3),
                arrowprops=dict(arrowstyle='->', color='#EA580C', lw=2))
    ax.text(4.0, 3.65, "publica", ha='center', fontsize=8, style='italic', color='#EA580C')

    # Setas Broker -> Opta (entrega)
    ax.annotate('', xy=(8.5, 3.3), xytext=(7.5, 3.3),
                arrowprops=dict(arrowstyle='->', color='#EA580C', lw=2))
    ax.text(8.0, 3.65, "entrega ao\nassinante", ha='center', fontsize=7.5, style='italic', color='#EA580C')

    # Setas Opta -> Broker (publica)
    ax.annotate('', xy=(7.5, 2.0), xytext=(8.5, 2.0),
                arrowprops=dict(arrowstyle='->', color='#2563EB', lw=2))
    ax.text(8.0, 1.6, "publica", ha='center', fontsize=8, style='italic', color='#2563EB')

    # Setas Broker -> React (entrega)
    ax.annotate('', xy=(3.5, 2.0), xytext=(4.5, 2.0),
                arrowprops=dict(arrowstyle='->', color='#2563EB', lw=2))
    ax.text(4.0, 1.6, "entrega ao\nassinante", ha='center', fontsize=7.5, style='italic', color='#2563EB')

    # Tópicos de retorno
    ax.text(6, 0.9, "bench/telemetry  |  bench/status  |  bench/diag  |  bench/safety",
            ha='center', fontsize=9, color='#2563EB', fontweight='bold')

    plt.tight_layout()
    out = os.path.join(SCRIPT_DIR, 'fig_mqtt.png')
    fig.savefig(out, dpi=DPI, bbox_inches='tight', facecolor='white')
    plt.close(fig)
    print(f"  Gerada: {out}")


if __name__ == "__main__":
    print("Gerando diagramas corrigidos...")
    fig1_arquitetura()
    fig4_rs485()
    fig5_mqtt()
    print("Concluído!")
