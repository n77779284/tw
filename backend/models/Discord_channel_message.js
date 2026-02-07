const crypto = require("crypto");

module.exports = (sequelize, DataTypes) => {
  const Discord_channel_message = sequelize.define(
    "Discord_channel_message",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: () => crypto.randomUUID(),
        primaryKey: true,
      },
      content: { type: DataTypes.TEXT, allowNull: false },
      file_url: { type: DataTypes.TEXT, allowNull: true },
      member_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "Discord_member", key: "id" },
        onDelete: "CASCADE",
      },
      channel_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "Discord_channel", key: "id" },
        onDelete: "CASCADE",
      },
      deleted: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    },
    { tableName: "Discord_channel_message", underscored: true, timestamps: true }
  );

  Discord_channel_message.associate = function (models) {
    Discord_channel_message.belongsTo(models.Discord_member, { foreignKey: "member_id" });
    Discord_channel_message.belongsTo(models.Discord_channel, { foreignKey: "channel_id" });
  };

  return Discord_channel_message;
};
