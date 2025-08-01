from collections import defaultdict

def build_menu_tree(menu_qs):
    menu_dict = {menu.id: menu for menu in menu_qs}
    tree = []

    for menu in menu_qs:
        parent_id = menu.parent_id
        if parent_id and parent_id in menu_dict:
            parent = menu_dict[parent_id]
            if not hasattr(parent, 'cached_children'):
                parent.cached_children = []
            parent.cached_children.append(menu)
        else:
            tree.append(menu)

    return tree

