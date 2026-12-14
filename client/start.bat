cmd

@echo off
title Iniciando Servidor Meu Projecto

:: 1. Navega ate o diretotio do projecto
cd /d "C:\xampp\htdocs\circle_beta_afcj\meu-projecto"

:: 2. (Opcional) Abre o navegador automaticamente na porta configurada (ex.: http://localhost:3000)
start http://localhost:3000

:: 3. Executa o servidor Node.js
node server.js

pause

:: cmd
:: @echo off
::cd /d "%~dp0"
::node server.js