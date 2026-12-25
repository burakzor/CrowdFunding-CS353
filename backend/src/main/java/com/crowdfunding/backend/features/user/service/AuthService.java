package com.crowdfunding.backend.features.user.service;

import com.crowdfunding.backend.common.exception.BadRequestException;
import com.crowdfunding.backend.common.exception.ConflictException;
import com.crowdfunding.backend.common.exception.ForbiddenException;
import com.crowdfunding.backend.common.exception.UnauthorizedException;
import com.crowdfunding.backend.features.user.dto.request.CreateAdminRequest;
import com.crowdfunding.backend.features.user.dto.request.LoginRequest;
import com.crowdfunding.backend.features.user.dto.request.RegisterRequest;
import com.crowdfunding.backend.features.user.model.AccountInfo;
import com.crowdfunding.backend.features.user.model.RegistrationCheck;
import com.crowdfunding.backend.features.user.model.User;
import com.crowdfunding.backend.features.user.repository.UserRepository;
import com.crowdfunding.backend.features.wallet.service.WalletService;
import com.crowdfunding.backend.security.AuthUser;
import java.nio.charset.StandardCharsets;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private static final int BCRYPT_MAX_BYTES = 72;

    private final UserRepository userRepository;
    private final WalletService walletService;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserRepository userRepository, WalletService walletService,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.walletService = walletService;
        this.passwordEncoder = passwordEncoder;
    }

    /** R1 + R2: creates the user, member, backer and wallet rows in one transaction. */
    @Transactional
    public AuthUser register(RegisterRequest request) {
        String userName = request.userName().trim();
        String email = request.email().trim();
        requireValidAccount(userName, email, request.password());

        int userId;
        try {
            userId = userRepository.insertMember(request.fullName().trim(), userName, email,
                    passwordEncoder.encode(request.password()), blankToNull(request.phoneNumber()));
        } catch (DuplicateKeyException ex) {
            throw alreadyTaken(ex);
        }
        walletService.createWallet(userId);
        return new AuthUser(userId, userName, AuthUser.Role.MEMBER);
    }

    /** For administrators. Does not log in as the new account. Returns its user ID. */
    @Transactional
    public int createAdmin(CreateAdminRequest request) {
        String userName = request.userName().trim();
        String email = request.email().trim();
        requireValidAccount(userName, email, request.password());
        try {
            return userRepository.insertAdmin(request.fullName().trim(), userName, email,
                    passwordEncoder.encode(request.password()));
        } catch (DuplicateKeyException ex) {
            throw alreadyTaken(ex);
        }
    }

    /** L1 + password check + L2. Unknown user and wrong password give the same error. */
    @Transactional(readOnly = true)
    public AuthUser login(LoginRequest request) {
        User user = userRepository.findByLogin(request.login().trim())
                .filter(u -> passwordEncoder.matches(request.password(), u.passwordHash()))
                .orElseThrow(() -> new UnauthorizedException(
                        "INVALID_CREDENTIALS", "Wrong user name, email or password"));

        if (!"ACTIVE".equals(user.accountStatus())) {
            throw new ForbiddenException("ACCOUNT_" + user.accountStatus(),
                    "This account is " + user.accountStatus().toLowerCase(java.util.Locale.ROOT));
        }

        AccountInfo account = userRepository.findAccountInfo(user.userId())
                .orElseThrow(() -> new UnauthorizedException(
                        "INVALID_CREDENTIALS", "Wrong user name, email or password"));

        AuthUser.Role role = AuthUser.Role.valueOf(account.accountType());
        if (role != request.accountType()) {
            throw new UnauthorizedException("WRONG_ACCOUNT_TYPE", role == AuthUser.Role.ADMIN
                    ? "This is an administrator account, use the Administrator tab"
                    : "This is a member account, use the Member tab");
        }
        return new AuthUser(user.userId(), user.userName(), role);
    }

    /** The password length in bytes, and R1. */
    private void requireValidAccount(String userName, String email, String password) {
        if (password.getBytes(StandardCharsets.UTF_8).length > BCRYPT_MAX_BYTES) {
            throw new BadRequestException("PASSWORD_TOO_LONG", "Password is too long");
        }
        RegistrationCheck check = userRepository.checkAvailability(userName, email);
        if (check.userNameTaken()) {
            throw usernameTaken();
        }
        if (check.emailTaken()) {
            throw emailTaken();
        }
    }

    // Someone took the same name or email between R1 and the insert.
    private static ConflictException alreadyTaken(DuplicateKeyException ex) {
        return ex.getMessage() != null && ex.getMessage().contains("uq_user_email")
                ? emailTaken() : usernameTaken();
    }

    private static ConflictException usernameTaken() {
        return new ConflictException("USERNAME_TAKEN", "This user name is already taken");
    }

    private static ConflictException emailTaken() {
        return new ConflictException("EMAIL_TAKEN", "This email is already registered");
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
