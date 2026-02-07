const crypto = require("crypto");

module.exports = (sequelize, DataTypes) => {
  const Discord_profile = sequelize.define(
    "Discord_profile",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: () => crypto.randomUUID(),
        primaryKey: true,
      },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
        references: { model: "Users", key: "user_id" },
        onDelete: "CASCADE",
      },
      name: { type: DataTypes.STRING, allowNull: false },
      imageUrl: { type: DataTypes.TEXT, allowNull: false, defaultValue: "" },
      email: { type: DataTypes.TEXT, allowNull: false, defaultValue: "" },
    },
    { tableName: "Discord_profile", underscored: true, timestamps: true }
  );

  Discord_profile.associate = function (models) {
    Discord_profile.belongsTo(models.User, { foreignKey: "user_id" });
    Discord_profile.hasMany(models.Discord_server, { foreignKey: "profile_id" });
    Discord_profile.hasMany(models.Discord_member, { foreignKey: "profile_id" });
    Discord_profile.hasMany(models.Discord_channel, { foreignKey: "profile_id" });
  };

  return Discord_profile;
};
