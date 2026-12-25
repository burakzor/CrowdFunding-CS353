package com.crowdfunding.backend.features.user.repository;

import com.crowdfunding.backend.features.user.model.AccountInfo;
import com.crowdfunding.backend.features.user.model.AccountStatus;
import com.crowdfunding.backend.features.user.model.Profile;
import com.crowdfunding.backend.features.user.model.RegistrationCheck;
import com.crowdfunding.backend.features.user.model.User;
import com.crowdfunding.backend.features.user.model.UserSummary;
import java.time.OffsetDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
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

    private static final RowMapper<UserSummary> SUMMARY_MAPPER = (rs, rowNum) -> new UserSummary(
            rs.getInt("user_id"),
            rs.getString("full_name"),
            rs.getString("user_name"),
            rs.getString("user_email"),
            rs.getBoolean("is_admin"),
            rs.getBoolean("is_creator"),
            rs.getBoolean("is_backer"),
            rs.getObject("registration_date", OffsetDateTime.class),
            AccountStatus.valueOf(rs.getString("account_status")));

    private final NamedParameterJdbcTemplate jdbc;

    public UserRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    // L1. The unique lower() indexes and chk_user_name guarantee at most one row.
    public Optional<User> findByLogin(String login) {
        String sql = """
                SELECT user_id, full_name, user_name, user_email, password,
                       account_status, registration_date, phone_number
                FROM Users
                WHERE lower(user_name) = lower(:login) OR lower(user_email) = lower(:login)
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

    // Like R2, for an administrator: no member, backer or wallet row. Returns the new user_id.
    public int insertAdmin(String fullName, String userName, String email, String passwordHash) {
        String sql = """
                WITH new_user AS (
                    INSERT INTO Users (full_name, user_name, user_email, password)
                    VALUES (:fullName, :userName, :email, :passwordHash)
                    RETURNING user_id
                )
                INSERT INTO Admin (user_id)
                SELECT user_id FROM new_user
                RETURNING user_id
                """;
        return jdbc.queryForObject(sql, Map.of("fullName", fullName, "userName", userName,
                "email", email, "passwordHash", passwordHash), Integer.class);
    }

    // The newest first. An empty query or a null status is not applied.
    public List<UserSummary> findUsers(String query, AccountStatus status, int limit, long offset) {
        String sql = """
                SELECT u.user_id, u.full_name, u.user_name, u.user_email,
                       a.user_id IS NOT NULL AS is_admin,
                       c.user_id IS NOT NULL AS is_creator,
                       b.user_id IS NOT NULL AS is_backer,
                       u.registration_date, u.account_status
                FROM Users u
                LEFT OUTER JOIN Admin a ON a.user_id = u.user_id
                LEFT OUTER JOIN Creator c ON c.user_id = u.user_id
                LEFT OUTER JOIN Backer b ON b.user_id = u.user_id
                WHERE (position(lower(:query) IN lower(u.full_name)) > 0
                       OR position(lower(:query) IN lower(u.user_name)) > 0
                       OR position(lower(:query) IN lower(u.user_email)) > 0)
                  AND (CAST(:status AS VARCHAR) IS NULL OR u.account_status = :status)
                ORDER BY u.registration_date DESC, u.user_id DESC
                LIMIT :limit OFFSET :offset
                """;
        return jdbc.query(sql, userFilter(query, status).addValue("limit", limit)
                .addValue("offset", offset), SUMMARY_MAPPER);
    }

    public long countUsers(String query, AccountStatus status) {
        String sql = """
                SELECT COUNT(*)
                FROM Users u
                WHERE (position(lower(:query) IN lower(u.full_name)) > 0
                       OR position(lower(:query) IN lower(u.user_name)) > 0
                       OR position(lower(:query) IN lower(u.user_email)) > 0)
                  AND (CAST(:status AS VARCHAR) IS NULL OR u.account_status = :status)
                """;
        return jdbc.queryForObject(sql, userFilter(query, status), Long.class);
    }

    public Optional<UserSummary> findUser(int userId) {
        String sql = """
                SELECT u.user_id, u.full_name, u.user_name, u.user_email,
                       a.user_id IS NOT NULL AS is_admin,
                       c.user_id IS NOT NULL AS is_creator,
                       b.user_id IS NOT NULL AS is_backer,
                       u.registration_date, u.account_status
                FROM Users u
                LEFT OUTER JOIN Admin a ON a.user_id = u.user_id
                LEFT OUTER JOIN Creator c ON c.user_id = u.user_id
                LEFT OUTER JOIN Backer b ON b.user_id = u.user_id
                WHERE u.user_id = :userId
                """;
        return jdbc.query(sql, Map.of("userId", userId), SUMMARY_MAPPER).stream().findFirst();
    }

    // 0 rows: no such user.
    public int updateStatus(int userId, AccountStatus status) {
        String sql = """
                UPDATE Users
                SET account_status = :status
                WHERE user_id = :userId
                """;
        return jdbc.update(sql, Map.of("userId", userId, "status", status.name()));
    }

    private static MapSqlParameterSource userFilter(String query, AccountStatus status) {
        return new MapSqlParameterSource()
                .addValue("query", query)
                .addValue("status", status == null ? null : status.name());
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

    // Called after updating Backer so a concurrent pledge cannot validate the old address.
    public List<String> pendingShippingRegions(int userId) {
        String sql = """
                SELECT DISTINCT r.region_name
                FROM Pledge p
                INNER JOIN ShippingRegion r ON r.region_id = p.region_id
                LEFT JOIN Shipment sh ON sh.backer_id = p.backer_id AND sh.campaign_id = p.campaign_id
                WHERE p.backer_id = :userId
                  AND (p.status = 'HELD' OR (p.status = 'CAPTURED' AND sh.ship_date IS NULL))
                  AND EXISTS (SELECT 1 FROM Includes i
                              INNER JOIN PhysicalItem pi ON pi.item_id = i.item_id
                              WHERE i.campaign_id = p.campaign_id AND i.tier_no = p.tier_no)
                """;
        return jdbc.queryForList(sql, Map.of("userId", userId), String.class);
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

    public boolean isActive(int userId) {
        String sql = """
                SELECT EXISTS (SELECT 1
                               FROM Users
                               WHERE user_id = :userId
                                 AND account_status = 'ACTIVE')
                """;
        Boolean active = jdbc.queryForObject(sql, Map.of("userId", userId), Boolean.class);
        return Boolean.TRUE.equals(active);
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
