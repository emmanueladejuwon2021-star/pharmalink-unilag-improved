const { createTursoModel } = require('../db/createTursoModel');

const Material = createTursoModel('materials', {
  beforeSave: async (doc) => {
    if (doc.viewsCount === undefined) doc.viewsCount = 0;
    if (doc.downloadsCount === undefined) doc.downloadsCount = 0;
    if (doc.isDeleted === undefined) doc.isDeleted = false;
  },
  methods: {
    toSafeMaterial() {
      const obj = typeof this.toObject === 'function' ? this.toObject() : { ...this };
      if (obj.uploader && typeof obj.uploader === 'object') {
        const u = { ...obj.uploader };
        delete u.password;
        obj.uploader = u;
      }
      return obj;
    }
  }
});

module.exports = Material;
