package com.lawyerlink.account;

import com.lawyerlink.account.dto.AccountSettingsRequest;
import com.lawyerlink.account.dto.PasswordChangeRequest;
import com.lawyerlink.auth.dto.AuthResponse;
import com.lawyerlink.user.User;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/account")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;

    @PutMapping("/settings")
    public AuthResponse updateSettings(
        @AuthenticationPrincipal User user,
        @Valid @RequestBody AccountSettingsRequest request
    ) {
        return accountService.updateSettings(user, request);
    }

    @PutMapping("/password")
    public void changePassword(
        @AuthenticationPrincipal User user,
        @Valid @RequestBody PasswordChangeRequest request
    ) {
        accountService.changePassword(user, request);
    }
}
