module.exports = (sequelize, DataTypes) => {
  const Featured_server = sequelize.define(
    "Featured_server",
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      server_id: {
        type: DataTypes.UUID,
        allowNull: false,
        unique: true,
        references: { model: "Discord_server", key: "id" },
        onDelete: "CASCADE",
      },
      sort_order: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
    },
    { tableName: "Featured_server", underscored: true, timestamps: true }
  );

  Featured_server.associate = function (models) {
    Featured_server.belongsTo(models.Discord_server, { foreignKey: "server_id" });
  };

  return Featured_server;
};
