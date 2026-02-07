const { createUser, getUser, updateUser } = require("../../service/repository/user.service");
const { User } = require("../../../models");
const { generalResponse } = require("../../helper/response.helper");
const updateFieldsFilter = require("../../helper/updateField.helper");
const AuthService = require("../../service/common/auth.service");
const { sendEmailOTP, generateOTP, verifyOtp, sendTwilioOTP, sendMesg91TP } = require("../../service/common/otp.service");
const { generateToken } = require("../../service/common/token.service");
const filterData = require("../../helper/filter.helper");
const { gettransaction_conf } = require("../../service/repository/Transactions/transaction_conf.service");

async function signupUser(req, res) {
    try {
        const type = req.body.login_type
        let isdemo = false
        let allowedUpdateFields = [];
        let filteredData;
        let isUser;
        if (!req.body.platform) {
            return generalResponse(
                res,
                {},
                "Platform is required",
                false,
                true,
                400
            );
        }
        if (req?.body?.password) {
            let hashedPassword = req.body.password
            hashedPassword = await AuthService.encryptPassword(hashedPassword)
            req.body.password = hashedPassword
        }

        let otp = await generateOTP();

        if (type == 'email') {
            allowedUpdateFields = ['email', 'login_type', 'user_name'];
            try {
                filteredData = updateFieldsFilter(req.body, allowedUpdateFields, false);
            }
            catch (err) {
                console.log(err);

                return generalResponse(
                    res,
                    {},
                    "Data is Missing",
                    false,
                    true
                );
            }
            if (!filteredData.email) {
                return generalResponse(res, {}, "Email is required", false, true, 400);
            }
            if (filteredData.email == 'demo@reelboost.com' && process.env.ISDEMO == 'true') {
                isdemo = true
            }

            isUser = await getUser({ email: filteredData.email })

            if (isUser == null) {
                const nameTrimmed = filteredData.user_name != null ? String(filteredData.user_name).trim() : '';
                if (nameTrimmed.length < 2) {
                    return generalResponse(res, {}, "Имя должно быть не короче 2 символов", false, true, 400);
                }
                if (nameTrimmed.length > 32) {
                    return generalResponse(res, {}, "Имя должно быть не длиннее 32 символов", false, true, 400);
                }
                const nameLower = nameTrimmed.toLowerCase();
                const existingByName = await User.findOne({ where: { user_name: nameLower } });
                if (existingByName) {
                    return generalResponse(res, {}, "Это имя уже занято", false, true, 409);
                }
                filteredData.user_name = nameLower;
            }
        }
        else if (type == 'phone') {
            allowedUpdateFields = ['mobile_num', 'country_code', 'login_type', 'country_short_name', 'country']
            try {
                filteredData = updateFieldsFilter(req.body, allowedUpdateFields, true);

            }
            catch (err) {
                console.log(err);

                return generalResponse(
                    res,
                    {},
                    "Data is Missing",
                    false,
                    true
                );
            }
            if (filteredData.phone == '1234567890' && filteredData.country_code == '+1' && process.env.ISDEMO == 'true') {
                isdemo = true
            }

            isUser = await getUser({ mobile_num: filteredData.mobile_num, country_code: filteredData.country_code }, true)
            console.log("isUser" , isUser);
            
        }
        else if (type == 'social') {
            req.body.login_verification_status = true

            allowedUpdateFields = ['email', 'login_type', 'device_token', 'first_name', 'last_name']
            try {
                filteredData = updateFieldsFilter(req.body, allowedUpdateFields, true);
            }
            catch (err) {
                console.log(err);

                return generalResponse(
                    res,
                    {},
                    "Data is Missing",
                    false,
                    true
                );
            }

            isUser = await getUser(filteredData)
        }

        if (isUser?.blocked_by_admin == true) {
            return generalResponse(
                res,
                {},
                "User Blocked by Admin",
                false,
                true,
                400
            );
        }
        if (isUser == null) {
            const transaction_conf_data = await gettransaction_conf({
                transaction_type: 'withdrawal',
            })
            filteredData.available_coins = transaction_conf_data.Records[0].welcome_bonus
            filteredData.otp = isdemo ? '1234' : otp

            filteredData.platforms = [req.body.platform]
            const newUser = await createUser(filteredData);

            const keysToRemove = [
                "password",
                "otp",
                "social_id",
                "id_proof",
                "selfie",
                "device_token"
            ];

            const user = filterData(
                newUser,
                keysToRemove,
                mode = "key")
            // const countryEntry = await createCountry(filteredData)
            if (type == 'email') {
                const sendOtp = isdemo ? true : await sendEmailOTP(req.body.email, otp)
                if (sendOtp) {

                    return generalResponse(
                        res,
                        { newUser: true },
                        "Otp Sent Successfully",
                        true,
                        true,
                    );
                }
                return generalResponse(res, {}, "Failed to send on email ", false, true)
            }

            if (type == "phone") {

                let sendOtp = false

                if (newUser.dataValues.country_code == "+91") {

                    sendOtp = isdemo ? true : await sendMesg91TP(newUser.dataValues.country_code, newUser.dataValues.mobile_num, otp)

                }
                else {

                    sendOtp = isdemo ? true : await sendTwilioOTP(newUser.dataValues.country_code, newUser.dataValues.mobile_num, otp)
                }

                if (sendOtp) {
                    return generalResponse(res, { newUser: true }, "Otp Sent Successfully ", true, true)
                }
                else {
                    return generalResponse(res, { newUser: true }, "Failed to sent ", false, true)
                }
            }
            if (type == 'social') {
                const token = await generateToken(
                    {
                        user_id: newUser.user_id,
                        email: newUser.email,
                        user_name: newUser.user_name,
                        login_type: newUser.login_type
                    }
                )
                return generalResponse(
                    res,
                    {
                        token: token,
                        user: newUser,
                        newUser: true

                    },
                    "User signed Up!!",
                    true,
                    true,
                );
            }
            return generalResponse(
                res,
                user,
                "SignUp Successfully!",
                true,
                true,
            );
        }
        else {

            if (type == 'social') {
                // allowedUpdateFields = ['email', 'full_name', 'user_name', 'country', 'login_type', 'device_token']
                let existingPlatform = isUser.platforms || [];

                if (!existingPlatform.includes(req.body.platform)) {
                    existingPlatform.push(req.body.platform);
                }
                const updatedUser = await updateUser({ platforms: existingPlatform }, {
                    user_id: isUser.user_id,
                })
                const token = await generateToken(
                    {
                        user_id: isUser.user_id,
                        email: isUser.email,
                        user_name: isUser.user_name,
                        login_type: isUser.login_type
                    }
                )
                return generalResponse(
                    res,
                    {
                        token: token,
                        user: isUser,
                        newUser: false

                    },
                    "User Already Exist! ",
                    false,
                    true,
                );
            }
            if (type == 'email') {
                if (filteredData.email == 'demo@reelboost.com' && process.env.ISDEMO == 'true') {
                    isdemo = true
                    otp = '1234'
                }

                const sendOtp = isdemo ? true : await sendEmailOTP(req.body.email, otp)
                let existingPlatform = isUser.platforms || [];

                if (!existingPlatform.includes(req.body.platform)) {
                    existingPlatform.push(req.body.platform);
                }

                updated = isdemo ? true : await updateUser({ otp: otp, platforms: existingPlatform }, {
                    user_id: isUser.user_id,
                })
                let newUser = true
                if (isUser.login_verification_status) {
                    newUser = false
                }
                if (sendOtp && updated) {

                    return generalResponse(
                        res,
                        { newUser: newUser },
                        "Otp Sent Successfully",
                        true,
                        true,
                    );
                }
                return generalResponse(res, {}, "Failed to send on email ", false, true)


            }
            if (type == "phone") {
                if (req.body.mobile_num == '1234567890' && req.body.country_code == '+1' && process.env.ISDEMO == 'true') {
                    isdemo = true
                    otp = '1234'
                }
                let sendOtp = false
                let updated = false
                let newUser = true
                if (isUser.login_verification_status && !isdemo) {
                    newUser = false
                }
                let existingPlatform = isUser.platforms || [];

                if (!existingPlatform.includes(req.body.platform)) {
                    existingPlatform.push(req.body.platform);
                }

                if (isUser.country_code == "+91") {

                    sendOtp = isdemo ? true : await sendMesg91TP(isUser.country_code, isUser.mobile_num, otp)
                    updated = isdemo ? true : await updateUser({ otp: otp, platforms: existingPlatform }, {
                        user_id: isUser.user_id,
                    });
                }
                else {

                    sendOtp = isdemo ? true : await sendTwilioOTP(isUser.country_code, isUser.mobile_num, otp)
                    updated = isdemo ? true : await updateUser({ otp: otp, platform: existingPlatform }, {
                        user_id: isUser.user_id,
                    });
                }
                if (sendOtp && updated) {
                    return generalResponse(res, { newUser: newUser }, "Otp Sent Successfully ", true, true)
                }
                else {
                    return generalResponse(res, { newUser: newUser }, "Failed to sent ", false, true)
                }
            }
            return generalResponse(
                res,
                "User Already Exist!",
                false,
                false,
            );
        }
    } catch (error) {
        console.error("Error in SignUp", error);
        return generalResponse(
            res,
            {},
            "Something went wrong while Signin!",
            false,
            true
        );
    }
}

async function OtpVerification(req, res) {
    try {
        
        const type = req.body.login_type
        const otp = req.body.otp
        if (otp == 0 || otp == "0") {
            return generalResponse(
                res,
                {},
                "Otp not Verified",
                false,
                true,
                400
            );
        }
        let isdemo = false
        let allowedUpdateFields = [];
        let filteredData
        if (type == 'email') {
            if (req.body.email == 'demo@reelboost.com' && process.env.ISDEMO == 'true') {
                isdemo = true
            }
            allowedUpdateFields = ['email', 'otp']
        }
        else if (type == 'phone') {
            if (req.body.mobile_num == '1234567890' && req.body.country_code == '+1' && process.env.ISDEMO == 'true') {
                isdemo = true
            }
            allowedUpdateFields = ['mobile_num', 'otp', 'country_code']
        }
        
        try {
            filteredData = updateFieldsFilter(req.body, allowedUpdateFields, true);
        }
        catch (err) {
            console.log(err);

            return generalResponse(
                res,
                { success: false },
                "Data is Missing",
                false,
                true
            );
        }
        

        const isVerified = await verifyOtp(filteredData, isdemo)
        if (isVerified) {
            const token = await generateToken({ user_id: isVerified.user_id })
            return generalResponse(
                res,
                {
                    token,
                    user: isVerified,
                },

                "Otp Verified Successfully",
                true,
                false,
            );
        }
        else {
            return generalResponse(
                res,
                { success: false },
                "Otp not Viryfied",
                false,
                true
            );
        }

    }
    catch (err) {
        console.log(err);
        return generalResponse(
            res,
            {},
            "Something went wrong while OTP Verification",
            false,
            true
        );
    }
}

/** Регистрация: имя (уникальное) + email + пароль. Без OTP. */
async function register(req, res) {
    try {
        const { user_name: rawName, email: rawEmail, password } = req.body || {};
        const email = (rawEmail && String(rawEmail).trim().toLowerCase()) || "";
        const nameTrimmed = (rawName && String(rawName).trim()) || "";

        if (!email) {
            return generalResponse(res, {}, "Email обязателен", false, true, 400);
        }
        if (nameTrimmed.length < 2) {
            return generalResponse(res, {}, "Имя должно быть не короче 2 символов", false, true, 400);
        }
        if (nameTrimmed.length > 32) {
            return generalResponse(res, {}, "Имя должно быть не длиннее 32 символов", false, true, 400);
        }
        if (!password || String(password).length < 6) {
            return generalResponse(res, {}, "Пароль не менее 6 символов", false, true, 400);
        }

        const existingByEmail = await getUser({ email });
        if (existingByEmail) {
            return generalResponse(res, {}, "Пользователь с таким email уже зарегистрирован", false, true, 409);
        }

        const nameLower = nameTrimmed.toLowerCase();
        const existingByName = await User.findOne({ where: { user_name: nameLower } });
        if (existingByName) {
            return generalResponse(res, {}, "Это имя уже занято", false, true, 409);
        }

        const hashedPassword = await AuthService.encryptPassword(String(password));
        const filteredData = {
            email,
            user_name: nameLower,
            password: hashedPassword,
            login_type: "email",
            login_verification_status: true,
            full_name: nameTrimmed,
            first_name: nameTrimmed,
            last_name: "",
            platforms: [req.body.platform || "web"],
        };

        const newUser = await createUser(filteredData);
        const token = await generateToken({
            user_id: newUser.user_id,
            email: newUser.email,
            user_name: newUser.user_name,
            login_type: newUser.login_type,
        });

        return generalResponse(
            res,
            { token, user: newUser },
            "Регистрация успешна",
            true,
            true,
            201
        );
    } catch (error) {
        console.error("Error in register", error);
        return generalResponse(res, {}, "Ошибка при регистрации", false, true, 500);
    }
}

/** Вход: email + пароль. */
async function login(req, res) {
    try {
        const { email: rawEmail, password } = req.body || {};
        const email = (rawEmail && String(rawEmail).trim().toLowerCase()) || "";

        if (!email) {
            return generalResponse(res, {}, "Email обязателен", false, true, 400);
        }
        if (!password) {
            return generalResponse(res, {}, "Пароль обязателен", false, true, 400);
        }

        const isUser = await getUser({ email });
        if (!isUser) {
            return generalResponse(res, {}, "Неверный email или пароль", false, true, 401);
        }
        if (isUser.blocked_by_admin) {
            return generalResponse(res, {}, "Пользователь заблокирован", false, true, 403);
        }

        const isMatch = await AuthService.comparePassword(String(password), isUser.password || "");
        if (!isMatch) {
            return generalResponse(res, {}, "Неверный email или пароль", false, true, 401);
        }

        const token = await generateToken({
            user_id: isUser.user_id,
            email: isUser.email,
            user_name: isUser.user_name,
            login_type: isUser.login_type,
        });

        return generalResponse(
            res,
            { token, user: isUser },
            "Вход выполнен",
            true,
            true
        );
    } catch (error) {
        console.error("Error in login", error);
        return generalResponse(res, {}, "Ошибка при входе", false, true, 500);
    }
}

module.exports = {
    signupUser,
    OtpVerification,
    register,
    login,
};  