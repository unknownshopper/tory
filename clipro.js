(function(global){
  const SUPPLIERS_KEY = 'clipro_suppliers';
  const CLIENTS_KEY = 'clipro_clients';
  const SUPPLIER_PROFILES_KEY = 'clipro_supplier_profiles';
  const CLIENT_PROFILES_KEY = 'clipro_client_profiles';

  function read(key){
    try { return JSON.parse(localStorage.getItem(key) || '[]'); }
    catch { return []; }
  }
  function write(key, val){ localStorage.setItem(key, JSON.stringify(val)); }

  function readMap(key){
    try { const obj = JSON.parse(localStorage.getItem(key) || '{}'); return obj && typeof obj === 'object' ? obj : {}; }
    catch { return {}; }
  }

  function profTemplate(name){
    return {
      name: name || '',
      rating: 0, // 0-5
      tags: [], // ['responsable','alta calidad']
      associatedCompanies: [], // strings
      notes: '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
  }

  const Clipro = {
    getSuppliers(){ return read(SUPPLIERS_KEY); },
    addSupplier(name){
      const n = (name || '').trim();
      if(!n) return;
      const list = read(SUPPLIERS_KEY);
      if(!list.map(s => s.toLowerCase()).includes(n.toLowerCase())){
        list.push(n);
        write(SUPPLIERS_KEY, list.sort());
      }
    },
    removeSupplier(name){
      const n = (name || '').trim();
      if(!n) return;
      const list = read(SUPPLIERS_KEY).filter(s => s.toLowerCase() !== n.toLowerCase());
      write(SUPPLIERS_KEY, list);
    },

    getClients(){ return read(CLIENTS_KEY); },
    addClient(name){
      const n = (name || '').trim();
      if(!n) return;
      const list = read(CLIENTS_KEY);
      if(!list.map(s => s.toLowerCase()).includes(n.toLowerCase())){
        list.push(n);
        write(CLIENTS_KEY, list.sort());
      }
    },
    removeClient(name){
      const n = (name || '').trim();
      if(!n) return;
      const list = read(CLIENTS_KEY).filter(s => s.toLowerCase() !== n.toLowerCase());
      write(CLIENTS_KEY, list);
    },

    // Supplier profiles
    getSupplierProfile(name){
      const n = (name||'').trim(); if(!n) return null;
      const map = readMap(SUPPLIER_PROFILES_KEY);
      return map[n] || null;
    },
    upsertSupplierProfile(data){
      const n = (data?.name||'').trim(); if(!n) return null;
      const map = readMap(SUPPLIER_PROFILES_KEY);
      const prev = map[n] || profTemplate(n);
      const next = { ...prev, ...data, name: n, updatedAt: Date.now() };
      map[n] = next; write(SUPPLIER_PROFILES_KEY, map);
      // ensure name catalog exists
      Clipro.addSupplier(n);
      return next;
    },

    // Client profiles
    getClientProfile(name){
      const n = (name||'').trim(); if(!n) return null;
      const map = readMap(CLIENT_PROFILES_KEY);
      return map[n] || null;
    },
    upsertClientProfile(data){
      const n = (data?.name||'').trim(); if(!n) return null;
      const map = readMap(CLIENT_PROFILES_KEY);
      const prev = map[n] || profTemplate(n);
      const next = { ...prev, ...data, name: n, updatedAt: Date.now() };
      map[n] = next; write(CLIENT_PROFILES_KEY, map);
      // ensure name catalog exists
      Clipro.addClient(n);
      return next;
    },

    // Navigation helpers (optional)
    getSupplierHash(name){ return `#supplier/${encodeURIComponent((name||'').trim())}`; },
    getClientHash(name){ return `#client/${encodeURIComponent((name||'').trim())}`; },
  };

  global.Clipro = Clipro;
})(window);