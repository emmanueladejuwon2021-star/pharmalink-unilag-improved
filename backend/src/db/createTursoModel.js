const crypto = require('crypto');
const { getTursoClient } = require('../config/turso');

function matchesFilter(doc, filter = {}) {
  if (!filter || typeof filter !== 'object') return true;
  for (const [key, cond] of Object.entries(filter)) {
    if (key === '$or' && Array.isArray(cond)) {
      if (!cond.some((sub) => matchesFilter(doc, sub))) return false;
      continue;
    }
    if (key === '$and' && Array.isArray(cond)) {
      if (!cond.every((sub) => matchesFilter(doc, sub))) return false;
      continue;
    }
    const val = key === '_id' ? (doc._id ?? doc.id) : doc[key];
    if (cond && typeof cond === 'object' && !Array.isArray(cond) && !(cond instanceof Date) && !(cond instanceof RegExp)) {
      if ('$in' in cond && !cond.$in.map(String).includes(String(val))) return false;
      if ('$ne' in cond && String(val) === String(cond.$ne)) return false;
      if ('$gte' in cond && !(val >= cond.$gte)) return false;
      if ('$lte' in cond && !(val <= cond.$lte)) return false;
      if ('$gt' in cond && !(val > cond.$gt)) return false;
      if ('$lt' in cond && !(val < cond.$lt)) return false;
      if ('$regex' in cond) {
        const re = cond.$regex instanceof RegExp ? cond.$regex : new RegExp(cond.$regex, cond.$options || '');
        if (!re.test(String(val || ''))) return false;
      }
      continue;
    }
    if (cond instanceof RegExp) {
      if (!cond.test(String(val || ''))) return false;
      continue;
    }
    if (String(val ?? '') !== String(cond ?? '')) return false;
  }
  return true;
}

class TursoQuery {
  constructor(promiseFactory) {
    this._factory = promiseFactory;
    this._sort = null;
    this._skip = 0;
    this._limit = null;
    this._populates = [];
  }
  sort(spec) { this._sort = spec; return this; }
  skip(n) { this._skip = Number(n) || 0; return this; }
  limit(n) { this._limit = Number(n); return this; }
  select() { return this; }
  populate(field, sel) {
    if (field && typeof field === 'object') {
      this._populates.push({ path: field.path, select: field.select || '' });
    } else if (field) {
      this._populates.push({ path: field, select: sel || '' });
    }
    return this;
  }
  lean() { return this; }
  async _applyPopulate(doc) {
    if (!doc || !this._populates.length) return doc;
    const TABLE_MAP = {
      user: 'users',
      author: 'users',
      follower: 'users',
      following: 'users',
      uploader: 'users',
      reviewedBy: 'users',
      actor: 'users',
      recipient: 'users',
      reporter: 'users',
      resolvedBy: 'users',
      createdBy: 'users',
      assignedTo: 'users',
      post: 'posts',
      comment: 'comments',
      parentComment: 'comments'
    };
    const db = getTursoClient();
    for (const { path: field } of this._populates) {
      const refId = doc[field];
      const table = TABLE_MAP[field];
      if (!refId || typeof refId !== 'string' || !table) continue;
      const res = await db.execute({ sql: `SELECT id, data FROM ${table} WHERE id = ?`, args: [refId] });
      if (res.rows[0]) {
        const refData = JSON.parse(res.rows[0].data);
        refData._id = res.rows[0].id;
        refData.id = res.rows[0].id;
        delete refData.password;
        doc[field] = refData;
      }
    }
    return doc;
  }
  async exec() {
    let rows = await this._factory();
    if (!Array.isArray(rows)) {
      return this._applyPopulate(rows);
    }
    if (this._sort && typeof this._sort === 'object') {
      const entries = Object.entries(this._sort);
      rows.sort((a, b) => {
        for (const [field, dir] of entries) {
          const av = a[field] ?? '';
          const bv = b[field] ?? '';
          if (av < bv) return dir < 0 ? 1 : -1;
          if (av > bv) return dir < 0 ? -1 : 1;
        }
        return 0;
      });
    }
    if (this._skip) rows = rows.slice(this._skip);
    if (this._limit !== null && !Number.isNaN(this._limit)) rows = rows.slice(0, this._limit);
    if (this._populates.length) {
      for (const r of rows) await this._applyPopulate(r);
    }
    return rows;
  }
  then(resolve, reject) {
    return this.exec().then(resolve, reject);
  }
}

function createTursoModel(tableName, options = {}) {
  const db = () => getTursoClient();

  function hydrate(row) {
    const data = JSON.parse(row.data);
    data._id = row.id;
    data.id = row.id;
    data.createdAt = data.createdAt || row.created_at;
    data.updatedAt = data.updatedAt || row.updated_at;
    data.toObject = function () {
      const copy = { ...this };
      delete copy.toObject;
      delete copy.toJSON;
      delete copy.save;
      delete copy.deleteOne;
      return copy;
    };
    data.toJSON = data.toObject;
    data.save = async function () {
      const now = new Date().toISOString();
      this.updatedAt = now;
      if (typeof options.beforeSave === 'function') {
        await options.beforeSave(this);
      }
      const serialized = JSON.stringify(this.toObject());
      await db().execute({
        sql: `INSERT OR REPLACE INTO ${tableName} (id, data, created_at, updated_at) VALUES (?, ?, ?, ?)`,
        args: [String(this._id), serialized, this.createdAt || now, now]
      });
      return this;
    };
    data.deleteOne = async function () {
      await db().execute({ sql: `DELETE FROM ${tableName} WHERE id = ?`, args: [String(this._id)] });
    };
    data.populate = async function (field) {
      const TABLE_MAP = {
        user: 'users',
        author: 'users',
        follower: 'users',
        following: 'users',
        uploader: 'users',
        reviewedBy: 'users',
        actor: 'users',
        recipient: 'users',
        reporter: 'users',
        resolvedBy: 'users',
        createdBy: 'users',
        assignedTo: 'users',
        post: 'posts',
        comment: 'comments',
        parentComment: 'comments'
      };
      const fieldName = field && typeof field === 'object' ? field.path : field;
      const refId = this[fieldName];
      const table = TABLE_MAP[fieldName];
      if (refId && typeof refId === 'string' && table) {
        const res = await db().execute({ sql: `SELECT id, data FROM ${table} WHERE id = ?`, args: [refId] });
        if (res.rows[0]) {
          const refData = JSON.parse(res.rows[0].data);
          refData._id = res.rows[0].id;
          refData.id = res.rows[0].id;
          delete refData.password;
          this[fieldName] = refData;
        }
      }
      return this;
    };
    if (typeof options.methods === 'object') {
      Object.assign(data, options.methods);
    }
    return data;
  }

  async function allRows() {
    const res = await db().execute(`SELECT id, data, created_at, updated_at FROM ${tableName}`);
    return res.rows.map(hydrate);
  }

  const Model = function (doc = {}) {
    const now = new Date().toISOString();
    const id = doc._id || doc.id || crypto.randomUUID();
    return hydrate({
      id: String(id),
      data: JSON.stringify({ ...doc, _id: String(id), createdAt: doc.createdAt || now, updatedAt: doc.updatedAt || now }),
      created_at: doc.createdAt || now,
      updated_at: doc.updatedAt || now
    });
  };

  Model.find = (filter = {}) => new TursoQuery(async () => (await allRows()).filter((d) => matchesFilter(d, filter)));
  Model.findOne = (filter = {}) => new TursoQuery(async () => (await allRows()).find((d) => matchesFilter(d, filter)) || null);
  Model.findById = (id) => new TursoQuery(async () => {
    const res = await db().execute({ sql: `SELECT id, data, created_at, updated_at FROM ${tableName} WHERE id = ?`, args: [String(id)] });
    return res.rows[0] ? hydrate(res.rows[0]) : null;
  });
  Model.countDocuments = async (filter = {}) => (await allRows()).filter((d) => matchesFilter(d, filter)).length;
  Model.create = async (doc) => {
    if (Array.isArray(doc)) {
      const results = [];
      for (const item of doc) results.push(await Model.create(item));
      return results;
    }
    const instance = Model(doc);
    await instance.save();
    return instance;
  };
  Model.insertMany = Model.create;
  function setNested(obj, path, value) {
    const parts = path.split('.');
    let cur = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!cur[parts[i]] || typeof cur[parts[i]] !== 'object') cur[parts[i]] = {};
      cur = cur[parts[i]];
    }
    cur[parts[parts.length - 1]] = value;
  }

  function getNested(obj, path) {
    return path.split('.').reduce((cur, k) => (cur && typeof cur === 'object' ? cur[k] : undefined), obj);
  }

  Model.findByIdAndUpdate = async (id, update = {}, opts = {}) => {
    const existing = await Model.findById(id);
    if (!existing) return null;
    const next = { ...existing.toObject() };
    const patch = update.$set ? { ...update.$set } : { ...update };
    delete patch.$inc;
    for (const [k, v] of Object.entries(patch)) {
      if (k.includes('.')) setNested(next, k, v);
      else next[k] = v;
    }
    if (update.$inc) {
      for (const [k, v] of Object.entries(update.$inc)) {
        const curVal = k.includes('.') ? getNested(next, k) : next[k];
        const newVal = (Number(curVal) || 0) + Number(v);
        if (k.includes('.')) setNested(next, k, newVal);
        else next[k] = newVal;
      }
    }
    const updated = Model({ ...next, _id: existing._id });
    await updated.save();
    return opts.new === false ? existing : updated;
  };
  Model.findOneAndUpdate = async (filter, update, opts = {}) => {
    const existing = await Model.findOne(filter);
    if (!existing) {
      if (opts.upsert) {
        const base = { ...filter, ...(update.$set || update) };
        delete base.$inc;
        return Model.create(base);
      }
      return null;
    }
    return Model.findByIdAndUpdate(existing._id, update, opts);
  };
  Model.findByIdAndDelete = async (id) => {
    const existing = await Model.findById(id);
    if (!existing) return null;
    await db().execute({ sql: `DELETE FROM ${tableName} WHERE id = ?`, args: [String(id)] });
    return existing;
  };
  Model.deleteMany = async (filter = {}) => {
    if (!filter || Object.keys(filter).length === 0) {
      await db().execute(`DELETE FROM ${tableName}`);
      return { deletedCount: 0 };
    }
    const targets = (await allRows()).filter((d) => matchesFilter(d, filter));
    for (const t of targets) {
      await db().execute({ sql: `DELETE FROM ${tableName} WHERE id = ?`, args: [String(t._id)] });
    }
    return { deletedCount: targets.length };
  };
  Model.deleteOne = async (filter = {}) => {
    const target = await Model.findOne(filter);
    if (!target) return { deletedCount: 0 };
    await db().execute({ sql: `DELETE FROM ${tableName} WHERE id = ?`, args: [String(target._id)] });
    return { deletedCount: 1 };
  };
  Model.updateOne = async (filter = {}, update = {}) => {
    const existing = await Model.findOne(filter);
    if (!existing) return { matchedCount: 0, modifiedCount: 0 };
    await Model.findByIdAndUpdate(existing._id, update);
    return { matchedCount: 1, modifiedCount: 1 };
  };
  Model.updateMany = async (filter = {}, update = {}) => {
    const targets = (await allRows()).filter((d) => matchesFilter(d, filter));
    for (const t of targets) {
      await Model.findByIdAndUpdate(t._id, update);
    }
    return { matchedCount: targets.length, modifiedCount: targets.length };
  };
  Model.aggregate = async () => [];
  Model.exists = async (filter = {}) => Boolean(await Model.findOne(filter));
  Model.distinct = async (field, filter = {}) => {
    const rows = (await allRows()).filter((d) => matchesFilter(d, filter));
    return [...new Set(rows.map((r) => r[field]).filter((v) => v !== undefined && v !== null))];
  };

  return Model;
}

module.exports = { createTursoModel };
