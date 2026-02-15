module.exports = (sequelize, DataTypes) => {
  const Twitch_stream = sequelize.define("Twitch_stream", {
    stream_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
      autoIncrement: true,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "Untitled Stream",
    },
    thumbnail: {
      type: DataTypes.STRING,
      allowNull: true,
      get() {
        const raw = this.getDataValue("thumbnail");
        if (!raw) return null;
        if (raw.includes("http://") || raw.includes("https://")) {
          return raw;
        }
        return `${process.env.baseUrl}/${raw}`;
      },
    },
    // LiveKit fields
    ingress_id: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: true,
    },
    server_url: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    stream_key: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    is_live: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    // Chat settings
    is_chat_enabled: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    is_chat_delayed: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    is_chat_followers_only: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  });

  Twitch_stream.associate = function (models) {
    Twitch_stream.belongsTo(models.User, {
      foreignKey: "user_id",
      allowNull: false,
      unique: true, // one stream per user
      onDelete: "CASCADE",
    });
  };

  return Twitch_stream;
};
