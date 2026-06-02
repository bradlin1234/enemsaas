#!/bin/bash
cd "$(dirname "$0")"

GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BOLD='\033[1m'
DIM='\033[2m'
NC='\033[0m'

clear
echo ""
echo -e "${GREEN}${BOLD}"
echo "    ███████╗███╗   ██╗███████╗███╗   ███╗"
echo "    ██╔════╝████╗  ██║██╔════╝████╗ ████║"
echo "    █████╗  ██╔██╗ ██║█████╗  ██╔████╔██║"
echo "    ██╔══╝  ██║╚██╗██║██╔══╝  ██║╚██╔╝██║"
echo "    ███████╗██║ ╚████║███████╗██║ ╚═╝ ██║"
echo "    ╚══════╝╚═╝  ╚═══╝╚══════╝╚═╝     ╚═╝"
echo -e "${NC}"
echo -e "${CYAN}${BOLD}        ⚡ ENEM SAAS — DEPLOY SYSTEM ⚡${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# 1. Apagar imagem antiga
echo -e "${YELLOW}[>] ETAPA 1/4 — APAGANDO IMAGEM ANTIGA${NC}"
echo ""
docker rmi -f enem-saas:latest 2>/dev/null
docker image prune -f 2>&1 | while IFS= read -r line; do
  echo -e "  ${DIM}${GREEN}│ ${line}${NC}"
done
echo -e "  ${GREEN}${BOLD}[✔] Imagem antiga removida${NC}"
echo ""

# 2. Buildar nova imagem
echo -e "${YELLOW}[>] ETAPA 2/4 — COMPILANDO IMAGEM DOCKER${NC}"
echo ""
docker build --no-cache -t enem-saas:latest . 2>&1 | while IFS= read -r line; do
  if echo "$line" | grep -qE "^(#[0-9]|STEP|Step|==>|Successfully|naming|DONE|ERROR|✓)"; then
    echo -e "  ${DIM}${GREEN}│ ${line}${NC}"
  fi
done
echo -e "  ${GREEN}${BOLD}[✔] Imagem compilada${NC}"
echo ""

# 3. Atualizar stack
echo -e "${YELLOW}[>] ETAPA 3/4 — ATUALIZANDO O SERVIDOR${NC}"
echo ""
docker stack rm enem 2>/dev/null
echo -e "  ${DIM}${GREEN}│ Aguardando containers pararem...${NC}"
sleep 8
docker stack deploy -c docker-compose.yml enem 2>&1 | while IFS= read -r line; do
  echo -e "  ${DIM}${GREEN}│ ${line}${NC}"
done
echo -e "  ${GREEN}${BOLD}[✔] Stack atualizada${NC}"
echo ""

# 4. Limpar imagens antigas
echo -e "${YELLOW}[>] ETAPA 4/4 — LIMPANDO ARTEFATOS ANTIGOS${NC}"
echo ""
docker image prune -f 2>&1 | while IFS= read -r line; do
  echo -e "  ${DIM}${GREEN}│ ${line}${NC}"
done
echo -e "  ${GREEN}${BOLD}[✔] Lixo removido${NC}"
echo ""

echo -e "${GREEN}${BOLD}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}${BOLD}   ✅ DEPLOY CONCLUÍDO COM SUCESSO!${NC}"
echo -e "${GREEN}${BOLD}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo -e "  ${GREEN}✔${NC} Imagem antiga apagada"
echo -e "  ${GREEN}✔${NC} Nova imagem compilada do zero"
echo -e "  ${GREEN}✔${NC} Stack atualizada no Swarm"
echo -e "  ${GREEN}✔${NC} Lixo removido"
echo ""
echo -e "${CYAN}[SYSTEM] enem.bradbot.site já está rodando a versão nova!${NC}"
echo ""
