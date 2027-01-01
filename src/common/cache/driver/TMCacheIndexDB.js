class TMCacheIndexDB {
  DB_NAME = "TMCacheDB";
  STORE_NAME = "CacheStore";
  DB_VERSION = 1;

  // tdmanh1 01/01/2027 dùng chung một kết nối, trước đây mỗi lần đọc ghi lại mở kết nối mới và không đóng
  dbPromise = null;

  openIndexedDB() {
    let me = this;
    if (!me.dbPromise) {
      me.dbPromise = me.connectIndexedDB().catch((error) => {
        me.dbPromise = null;
        throw error;
      });
    }
    return me.dbPromise;
  }

  connectIndexedDB() {
    let me = this;
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(me.DB_NAME, me.DB_VERSION);
      request.onupgradeneeded = function (event) {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(me.STORE_NAME)) {
          db.createObjectStore(me.STORE_NAME);
        }
      };
      request.onsuccess = () => {
        let db = request.result;
        // trình duyệt đóng kết nối hoặc tab khác cần nâng cấp thì lần sau mở lại
        db.onclose = () => {
          me.dbPromise = null;
        };
        db.onversionchange = () => {
          db.close();
          me.dbPromise = null;
        };
        resolve(db);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async setItem(key, value) {
    let me = this;
    const db = await me.openIndexedDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(me.STORE_NAME, "readwrite");
      const store = tx.objectStore(me.STORE_NAME);
      const request = store.put(value, key);

      request.onsuccess = () => resolve(true);
      request.onerror = () => reject(request.error);
    });
  }

  async getItem(key) {
    let me = this;
    const db = await me.openIndexedDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(me.STORE_NAME, "readonly");
      const store = tx.objectStore(me.STORE_NAME);
      const request = store.get(key);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async removeItem(key) {
    let me = this;
    const db = await me.openIndexedDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(me.STORE_NAME, "readwrite");
      const store = tx.objectStore(me.STORE_NAME);
      const request = store.delete(key);

      request.onsuccess = () => resolve(true);
      request.onerror = () => reject(request.error);
    });
  }
}
export default new TMCacheIndexDB();
