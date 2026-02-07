const crypto = require("crypto");

module.exports = (sequelize, DataTypes) => {
  const Discord_member = sequelize.define(
    "Discord_member",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: () => crypto.randomUUID(),
        primaryKey: true,
      },
      role: {
        type: DataTypes.ENUM("ADMIN", "MODERATOR", "GUEST"),
        allowNull: false,
        defaultValue: "GUEST",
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
    },
    { tableName: "Discord_member", underscored: true, timestamps: true }
  );

  Discord_member.associate = function (models) {
    Discord_member.belongsTo(models.Discord_profile, { foreignKey: "profile_id" });
    Discord_member.belongsTo(models.Discord_server, { foreignKey: "server_id" });
    Discord_member.hasMany(models.Discord_channel_message, { foreignKey: "member_id" });
    Discord_member.hasMany(models.Discord_direct_message, { foreignKey: "member_id" });
    Discord_member.hasMany(models.Discord_conversation, { as: "MemberOne", foreignKey: "member_one_id" });
    Discord_member.hasMany(models.Discord_conversation, { as: "MemberTwo", foreignKey: "member_two_id" });
  };

  return Discord_member;
};
