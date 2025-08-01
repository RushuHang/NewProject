def extract_values(params: dict) -> dict:
    """
    Extracts non-empty values from the parameters dictionary.
    Example: {
      'param1': {
        'value': 'value1',
        'type': 'string'
      }, 
      'param2': {
        'value': '2',
        'type': 'integer'
      }
    }
    Returns: {'param1': 'value1', 'param2': '2'}
    """
    result = {}
    for key, meta in params.items():
        val = meta.get("value")
        if val not in (None, ''):
            result[key] = val
    return result