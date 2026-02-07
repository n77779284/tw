const crypto = require("crypto");

module.exports = (sequelize, DataTypes) => {
  const Discord_direct_message = sequelize.define(
    "Discord_direct_message",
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
      conversation_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "Discord_conversation", key: "id" },
        onDelete: "CASCADE",
      },
      deleted: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    },
    { tableName: "Discord_direct_message", underscored: true, timestamps: true }
  );

  Discord_direct_message.associate = function (models) {
    Discord_direct_message.belongsTo(models.Discord_member, { foreignKey: "member_id" });
    Discord_direct_message.belongsTo(models.Discord_conversation, { foreignKey: "conversation_id" });
  };

  return Discord_direct_message;
};
