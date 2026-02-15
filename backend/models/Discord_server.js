const crypto = require("crypto");

module.exports = (sequelize, DataTypes) => {
  const Discord_server = sequelize.define(
    "Discord_server",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: () => crypto.randomUUID(),
        primaryKey: true,
      },
      name: { type: DataTypes.STRING, allowNull: false },
      imageUrl: { type: DataTypes.TEXT, allowNull: false, defaultValue: "" },
      bannerUrl: { type: DataTypes.TEXT, allowNull: true, defaultValue: "" },
      invite_code: { type: DataTypes.STRING, allowNull: false, unique: true },
      profile_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "Discord_profile", key: "id" },
        onDelete: "CASCADE",
      },
    },
    { tableName: "Discord_server", underscored: true, timestamps: true }
  );

  Discord_server.associate = function (models) {
    Discord_server.belongsTo(models.Discord_profile, { foreignKey: "profile_id" });
    Discord_server.hasMany(models.Discord_member, { foreignKey: "server_id" });
    Discord_server.hasMany(models.Discord_channel, { foreignKey: "server_id" });
    Discord_server.hasOne(models.Featured_server, { foreignKey: "server_id" });
    if (models.Social) {
      Discord_server.hasMany(models.Social, { foreignKey: "server_id" });
    }
  };

  return Discord_server;
};
