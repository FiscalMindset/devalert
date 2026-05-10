def filter_new_items(items, seen_ids):
    new_items = []
    for item in items:
        if item.get('id') not in seen_ids:
            new_items.append(item)
    return new_items
