"""
WorldWeaver Sidecar — Inicialização do Backend Python
=====================================================
Script de entrada que o Tauri inicia como sidecar.
Configura o ambiente e inicia o Flask.
"""

import os
import sys
import subprocess
from pathlib import Path

def get_base_dir():
    """Retorna o diretório base do backend."""
    if getattr(sys, 'frozen', False):
        # Rodando como binário empacotado (PyInstaller)
        return Path(sys._MEIPASS) / "backend"
    else:
        # Rodando em desenvolvimento
        return Path(__file__).parent.parent.parent.parent / "backend"

def main():
    base_dir = get_base_dir()
    app_py = base_dir / "app.py"
    
    if not app_py.exists():
        print(f"ERRO: app.py não encontrado em {app_py}", file=sys.stderr)
        sys.exit(1)
    
    # Configura variáveis de ambiente
    env = os.environ.copy()
    env['FLASK_HOST'] = '127.0.0.1'
    env['FLASK_PORT'] = '5000'
    env['FLASK_DEBUG'] = 'false'
    
    # Inicia o Flask
    print(f"Iniciando WorldWeaver Backend de {app_py}...")
    try:
        process = subprocess.Popen(
            [sys.executable, str(app_py)],
            cwd=str(base_dir),
            env=env,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
        )
        
        # Aguarda o backend iniciar
        import time
        time.sleep(2)
        
        if process.poll() is not None:
            stdout, stderr = process.communicate()
            print(f"Falha ao iniciar backend: {stderr.decode()}", file=sys.stderr)
            sys.exit(1)
        
        print(f"Backend iniciado com PID {process.pid}")
        process.wait()
        
    except KeyboardInterrupt:
        print("Backend encerrado pelo usuário.")
    except Exception as e:
        print(f"Erro ao iniciar backend: {e}", file=sys.stderr)
        sys.exit(1)

if __name__ == '__main__':
    main()
