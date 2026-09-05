# Sidecar Python — WorldWeaver Backend

Este diretório contém o backend Python que é iniciado automaticamente pelo Tauri como sidecar.

## Como funciona

1. O Tauri inicia o binário `worldweaver-backend` (compilado via PyInstaller)
2. O binário desempacota o Python + dependências em uma pasta temporária
3. O Flask inicia em `http://127.0.0.1:5000`
4. O frontend React se conecta à API local

## Desenvolvimento

Para testar o backend manualmente:

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

## Empacotamento (Build)

O PyInstaller cria um binário único que inclui:
- Python runtime
- Todas as dependências
- O código do backend

Comando para gerar o binário:
```bash
pyinstaller --onefile --name worldweaver-backend run_backend.py
```
