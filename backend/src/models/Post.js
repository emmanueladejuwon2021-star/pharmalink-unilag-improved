const { createTursoModel } = require('../db/createTursoModel');

const Post = createTursoModel('posts', {
  beforeSave: async (doc) => {
    if (doc.viewsCount === undefined) doc.viewsCount = 0;
    if (doc.likesCount === undefined) doc.likesCount = 0;
    if (doc.repliesCount === undefined) doc.repliesCount = 0;
    if (doc.reLinksCount === undefined) doc.reLinksCount = 0;
    if (doc.isPinned === undefined) doc.isPinned = false;
    if (doc.isEdited === undefined) doc.isEdited = false;
    if (doc.isDeleted === undefined) doc.isDeleted = false;
    if (!Array.isArray(doc.tags)) doc.tags = [];
  },
  methods: {
    toSafePost() {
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

module.exports = Post;
