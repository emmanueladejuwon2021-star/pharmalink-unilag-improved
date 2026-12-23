const bcrypt = require('bcryptjs');
const { createTursoModel } = require('../db/createTursoModel');

const User = createTursoModel('users', {
  beforeSave: async (user) => {
    if (user.email) user.email = String(user.email).toLowerCase().trim();
    if (user.matricNumber) user.matricNumber = String(user.matricNumber).trim();
    if (!user.role) user.role = 'student';
    if (!user.verificationStatus) user.verificationStatus = 'unverified';
    if (user.isSuspended === undefined) user.isSuspended = false;
    if (user.password && !String(user.password).startsWith('$2a$') && !String(user.password).startsWith('$2b$')) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(String(user.password), salt);
    }
  },
  methods: {
    async comparePassword(candidatePassword) {
      if (!this.password || !candidatePassword) return false;
      return bcrypt.compare(String(candidatePassword), String(this.password));
    },
    toSafeObject() {
      const obj = typeof this.toObject === 'function' ? this.toObject() : { ...this };
      delete obj.password;
      return obj;
    },
    toPublicProfile() {
      return {
        _id: this._id,
        fullName: this.fullName,
        level: this.level,
        department: this.department || null,
        bio: this.bio || '',
        interests: this.interests || [],
        socialLinks: this.socialLinks || {},
        verificationStatus: this.verificationStatus || 'unverified',
        role: this.role || 'student',
        followersCount: this.followersCount || 0,
        followingCount: this.followingCount || 0,
        createdAt: this.createdAt
      };
    }
  }
});

module.exports = User;
