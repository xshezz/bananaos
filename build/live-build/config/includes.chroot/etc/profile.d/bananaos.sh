# BananaOS kabuk karşılaması
if [ -n "$PS1" ]; then
    printf '\n  \033[1;33m[banana] BananaOS\033[0m 1.0 (Plantain) · Debian 12\n'
    printf '  Yardım: \033[36mbananaos-welcome --force\033[0m  ·  Sistem: \033[36mneofetch\033[0m\n\n'
fi

alias banana='echo "[banana]"'
alias guncelle='sudo apt update && sudo apt upgrade'
