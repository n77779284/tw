const crypto = require("crypto");

module.exports = (sequelize, DataTypes) => {
  const Discord_channel = sequelize.define(
    "Discord_channel",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: () => crypto.randomUUID(),
        primaryKey: true,
      },
      name: { type: DataTypes.STRING, allowNull: false },
      type: {
        type: DataTypes.ENUM("TEXT", "AUDIO", "VIDEO"),
        allowNull: false,
        defaultValue: "TEXT",
      },
      profile_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "Discord_profile", key: "id" },
        onDelete: "CASCADE",
      },
      server_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "Discord_server", key: "id" },
        onDelete: "CASCADE",
      },
      image_url: { type: DataTypes.TEXT, allowNull: true, defaultValue: "" },
      banner_url: { type: DataTypes.TEXT, allowNull: true, defaultValue: "" },
    },
    { tableName: "Discord_channel", underscored: true, timestamps: true }
  );

  Discord_channel.associate = function (models) {
    Discord_channel.belongsTo(models.Discord_profile, { foreignKey: "profile_id" });
    Discord_channel.belongsTo(models.Discord_server, { foreignKey: "server_id" });
    Discord_channel.hasMany(models.Discord_channel_message, { foreignKey: "channel_id" });
  };

  return Discord_channel;
};
