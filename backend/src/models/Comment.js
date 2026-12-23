const { createTursoModel } = require('../db/createTursoModel');

const Comment = createTursoModel('comments', {
  beforeSave: async (doc) => {
    if (doc.likesCount === undefined) doc.likesCount = 0;
    if (doc.isEdited === undefined) doc.isEdited = false;
    if (doc.isDeleted === undefined) doc.isDeleted = false;
  },
  methods: {
    toSafeComment() {
      const obj = typeof this.toObject === 'function' ? this.toObject() : { ...this };
      if (obj.author && typeof obj.author === 'object') {
        const a = { ...obj.author };
        delete a.password;
        obj.author = a;
      }
      return obj;
    }
  }
});

module.exports = Comment;
