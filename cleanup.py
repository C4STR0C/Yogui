import os
import shutil

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

to_delete_files = [
    os.path.join(BASE_DIR, 'static', 'img', 'bufanda.svg'),
    os.path.join(BASE_DIR, 'static', 'img', 'gafas.svg'),
    os.path.join(BASE_DIR, 'static', 'img', 'gorro.svg'),
    os.path.join(BASE_DIR, 'static', 'img', 'lazo.svg'),
    os.path.join(BASE_DIR, 'static', 'img', 'tiara.svg'),
    os.path.join(BASE_DIR, 'static', 'img', 'Yogui', 'yogui_bear.svg'),
    os.path.join(BASE_DIR, 'static', 'script.js')
]

to_delete_dirs = [
    os.path.join(BASE_DIR, 'static', 'img', 'Yogui'),
    os.path.join(BASE_DIR, 'Yogui')
]

for file_path in to_delete_files:
    if os.path.exists(file_path):
        try:
            os.remove(file_path)
            print(f"Eliminado archivo: {file_path}")
        except Exception as e:
            print(f"Error eliminando {file_path}: {e}")

for dir_path in to_delete_dirs:
    if os.path.exists(dir_path):
        try:
            shutil.rmtree(dir_path)
            print(f"Eliminado directorio: {dir_path}")
        except Exception as e:
            print(f"Error eliminando {dir_path}: {e}")

print("¡Limpieza completada!")
