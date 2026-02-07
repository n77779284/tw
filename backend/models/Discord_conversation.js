const crypto = require("crypto");

module.exports = (sequelize, DataTypes) => {
  const Discord_conversation = sequelize.define(
    "Discord_conversation",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: () => crypto.randomUUID(),
        primaryKey: true,
      },
      member_one_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "Discord_member", key: "id" },
        onDelete: "CASCADE",
      },
      member_two_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "Discord_member", key: "id" },
        onDelete: "CASCADE",
      },
    },
    {
      tableName: "Discord_conversation",
      underscored: true,
      timestamps: false,
      indexes: [{ unique: true, fields: ["member_one_id", "member_two_id"] }],
    }
  );

  Discord_conversation.associate = function (models) {
    Discord_conversation.belongsTo(models.Discord_member, { as: "MemberOne", foreignKey: "member_one_id" });
    Discord_conversation.belongsTo(models.Discord_member, { as: "MemberTwo", foreignKey: "member_two_id" });
    Discord_conversation.hasMany(models.Discord_direct_message, { foreignKey: "conversation_id" });
  };

  return Discord_conversation;
};
