package com.crowdfunding.backend.features.user.repository;

import com.crowdfunding.backend.features.user.model.AccountInfo;
import com.crowdfunding.backend.features.user.model.Profile;
import com.crowdfunding.backend.features.user.model.RegistrationCheck;
import com.crowdfunding.backend.features.user.model.User;
import java.time.OffsetDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class UserRepository {

    private static final RowMapper<User> USER_MAPPER = (rs, rowNum) -> new User(
            rs.getInt("user_id"),
            rs.getString("full_name"),
            rs.getString("user_name"),
            rs.getString("user_email"),
            rs.getString("password"),
            rs.getString("account_status"),
            rs.getObject("registration_date", OffsetDateTime.class),
            rs.getString("phone_number"));

    private static final RowMapper<AccountInfo> ACCOUNT_INFO_MAPPER = (rs, rowNum) -> new AccountInfo(
            rs.getInt("user_id"),
            rs.getString("account_type"),
            rs.getBoolean("is_creator"),
            rs.getBoolean("is_backer"));

    private static final RowMapper<RegistrationCheck> REGISTRATION_CHECK_MAPPER = (rs, rowNum) -> new RegistrationCheck(
            rs.getBoolean("user_name_taken"),
            rs.getBoolean("email_taken"));

    private static final RowMapper<Profile> PROFILE_MAPPER = (rs, rowNum) -> new Profile(
            rs.getInt("user_id"),
            rs.getString("full_name"),
            rs.getString("user_name"),
            rs.getString("user_email"),
            rs.getString("phone_number"),
            rs.getObject("registration_date", OffsetDateTime.class),
            rs.getString("account_type"),
            rs.getBoolean("is_creator"),
            rs.getBoolean("is_backer"),
            rs.getString("bio"),
            rs.getString("street"),
            rs.getString("city"),
            rs.getString("postal_code"),
            rs.getString("country"));

    private final NamedParameterJdbcTemplate jdbc;

    public UserRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    // L1. The unique lower() indexes and chk_user_name guarantee at most one row.
    public Optional<User> findActiveByLogin(String login) {
        String sql = """
                SELECT user_id, full_name, user_name, user_email, password,
                       account_status, registration_date, phone_number
                FROM Users
                WHERE (lower(user_name) = lower(:login) OR lower(user_email) = lower(:login))
                  AND account_status = 'ACTIVE'
                """;
        return jdbc.query(sql, Map.of("login", login), USER_MAPPER).stream().findFirst();
    }

    // L2. No row: the user is neither an admin nor a member.
    public Optional<AccountInfo> findAccountInfo(int userId) {
        String sql = """
                SELECT u.user_id,
                       CASE WHEN a.user_id IS NOT NULL THEN 'ADMIN'
                            WHEN m.user_id IS NOT NULL THEN 'MEMBER'
                       END AS account_type,
                       c.user_id IS NOT NULL AS is_creator,
                       b.user_id IS NOT NULL AS is_backer
                FROM Users u
                LEFT OUTER JOIN Admin a ON a.user_id = u.user_id
                LEFT OUTER JOIN Member m ON m.user_id = u.user_id
                LEFT OUTER JOIN Creator c ON c.user_id = m.user_id
                LEFT OUTER JOIN Backer b ON b.user_id = m.user_id
                WHERE u.user_id = :userId
                  AND (a.user_id IS NOT NULL OR m.user_id IS NOT NULL)
                """;
        return jdbc.query(sql, Map.of("userId", userId), ACCOUNT_INFO_MAPPER).stream().findFirst();
    }

    // R1.
    public RegistrationCheck checkAvailability(String userName, String email) {
        String sql = """
                SELECT EXISTS (SELECT 1 FROM Users
                               WHERE lower(user_name) = lower(:userName)) AS user_name_taken,
                       EXISTS (SELECT 1 FROM Users
                               WHERE lower(user_email) = lower(:email)) AS email_taken
                """;
        return jdbc.queryForObject(sql, Map.of("userName", userName, "email", email),
                REGISTRATION_CHECK_MAPPER);
    }

    // R2 without the wallet, which the wallet feature creates. Returns the new user_id.
    public int insertMember(String fullName, String userName, String email,
                            String passwordHash, String phoneNumber) {
        String sql = """
                WITH new_user AS (
                    INSERT INTO Users (full_name, user_name, user_email, password, phone_number)
                    VALUES (:fullName, :userName, :email, :passwordHash, :phoneNumber)
                    RETURNING user_id
                ),
                new_member AS (
                    INSERT INTO Member (user_id)
                    SELECT user_id FROM new_user
                    RETURNING user_id
                ),
                new_backer AS (
                    INSERT INTO Backer (user_id)
                    SELECT user_id FROM new_member
                    RETURNING user_id
                )
                SELECT user_id FROM new_backer
                """;
        // HashMap: Map.of does not accept the null phone number.
        Map<String, Object> params = new HashMap<>();
        params.put("fullName", fullName);
        params.put("userName", userName);
        params.put("email", email);
        params.put("passwordHash", passwordHash);
        params.put("phoneNumber", phoneNumber);
        return jdbc.queryForObject(sql, params, Integer.class);
    }

    public Optional<Profile> findProfile(int userId) {
        String sql = """
                SELECT u.user_id, u.full_name, u.user_name, u.user_email,
                       u.phone_number, u.registration_date,
                       CASE WHEN a.user_id IS NOT NULL THEN 'ADMIN' ELSE 'MEMBER' END
                           AS account_type,
                       c.user_id IS NOT NULL AS is_creator,
                       b.user_id IS NOT NULL AS is_backer,
                       c.bio, b.street, b.city, b.postal_code, b.country
                FROM Users u
                LEFT OUTER JOIN Admin a ON a.user_id = u.user_id
                LEFT OUTER JOIN Creator c ON c.user_id = u.user_id
                LEFT OUTER JOIN Backer b ON b.user_id = u.user_id
                WHERE u.user_id = :userId
                """;
        return jdbc.query(sql, Map.of("userId", userId), PROFILE_MAPPER).stream().findFirst();
    }

    public int updateProfile(int userId, String fullName, String phoneNumber) {
        String sql = """
                UPDATE Users
                SET full_name = :fullName, phone_number = :phoneNumber
                WHERE user_id = :userId
                """;
        Map<String, Object> params = new HashMap<>();
        params.put("userId", userId);
        params.put("fullName", fullName);
        params.put("phoneNumber", phoneNumber);
        return jdbc.update(sql, params);
    }

    // 0 rows: the user is not a backer.
    public int updateAddress(int userId, String street, String city, String postalCode, String country) {
        String sql = """
                UPDATE Backer
                SET street = :street, city = :city, postal_code = :postalCode, country = :country
                WHERE user_id = :userId
                """;
        Map<String, Object> params = new HashMap<>();
        params.put("userId", userId);
        params.put("street", street);
        params.put("city", city);
        params.put("postalCode", postalCode);
        params.put("country", country);
        return jdbc.update(sql, params);
    }

    // 0 rows: the user is not a creator yet.
    public int updateBio(int userId, String bio) {
        String sql = """
                UPDATE Creator
                SET bio = :bio
                WHERE user_id = :userId
                """;
        Map<String, Object> params = new HashMap<>();
        params.put("userId", userId);
        params.put("bio", bio);
        return jdbc.update(sql, params);
    }

    // A member becomes a creator when they start their first campaign.
    public void insertCreatorIfMissing(int memberId) {
        String sql = """
                INSERT INTO Creator (user_id)
                VALUES (:memberId)
                ON CONFLICT (user_id) DO NOTHING
                """;
        jdbc.update(sql, Map.of("memberId", memberId));
    }

    // S2.
    public boolean isActiveBacker(int userId) {
        String sql = """
                SELECT EXISTS (SELECT 1
                               FROM Backer b
                               INNER JOIN Users u ON u.user_id = b.user_id
                               WHERE b.user_id = :userId
                                 AND u.account_status = 'ACTIVE')
                """;
        Boolean active = jdbc.queryForObject(sql, Map.of("userId", userId), Boolean.class);
        return Boolean.TRUE.equals(active);
    }
}
