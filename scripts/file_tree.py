import json
from glob import glob
import os

root_folder = "."
final_dict = {}
dir_contents_file = "contents.json"

def sorting_function(item):
    if item:
        if type(item) == str:
            return(item)
        elif type(item) == dict:
            return(list(item.keys())[0])
    else:
        return("")

def process_directory(path):
    file_name = os.path.basename(path)
    if os.path.isfile(path):
        return(file_name)
    elif os.path.isdir(path):
        dir_contents = glob(f"{path}/*")
        result = {file_name: []}
        for file in dir_contents:
            result[file_name].append(process_directory(file))
        result[file_name].sort(key=sorting_function) # Sort the result
        return(result)

final_dict = process_directory(root_folder)

with open(dir_contents_file, "wt", encoding="utf-8") as dir_conents_f:
    dir_conents_f.write(json.dumps(final_dict, indent=2))