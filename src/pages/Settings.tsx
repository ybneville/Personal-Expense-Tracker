
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "../services/supabase";

function Settings() {
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadAccount() {
      try {
        const { data, error } = await supabase.auth.getUser();

        if (error) throw error;

        if (data.user) {
          setEmail(data.user.email ?? "");
          setFullName(
            data.user.user_metadata?.full_name ?? ""
          );
        }
      } catch (error) {
        console.error("Account loading failed:", error);
        setErrorMessage("Could not load your account information.");
      } finally {
        setLoading(false);
      }
    }

    loadAccount();
  }, []);

  async function handleProfileUpdate(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!fullName.trim()) {
      setErrorMessage("Please enter your name.");
      return;
    }

    try {
      setSavingProfile(true);
      setErrorMessage("");
      setProfileMessage("");

      const { error } = await supabase.auth.updateUser({
        data: {
          full_name: fullName.trim(),
        },
      });

      if (error) throw error;

      setProfileMessage("Your profile has been updated successfully.");
    } catch (error) {
      console.error("Profile update failed:", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not update your profile."
      );
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordUpdate(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setErrorMessage("");
    setPasswordMessage("");

    if (newPassword.length < 8) {
      setErrorMessage(
        "Your new password must contain at least 8 characters."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage("Your passwords do not match.");
      return;
    }

    try {
      setSavingPassword(true);

      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;

      setNewPassword("");
      setConfirmPassword("");
      setPasswordMessage("Your password has been changed successfully.");
    } catch (error) {
      console.error("Password update failed:", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not change your password."
      );
    } finally {
      setSavingPassword(false);
    }
  }

  if (loading) {
    return (
      <div className="settings-page">
        <p>Loading account settings...</p>
      </div>
    );
  }

  return (
    <div className="settings-page">
      <div className="settings-heading">
        <div>
          <h1>Settings</h1>
          <p>Manage your account and security preferences.</p>
        </div>
      </div>

      {errorMessage && (
        <p className="settings-error" role="alert">
          {errorMessage}
        </p>
      )}

      <section className="settings-card">
        <div className="settings-card-heading">
          <div className="settings-icon">👤</div>
          <div>
            <h2>Profile Information</h2>
            <p>Update your personal account information.</p>
          </div>
        </div>

        <form onSubmit={handleProfileUpdate}>
          <label htmlFor="settings-name">Full Name</label>
          <input
            id="settings-name"
            type="text"
            placeholder="Enter your full name"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            required
          />

          <label htmlFor="settings-email">Email Address</label>
          <input
            id="settings-email"
            type="email"
            value={email}
            readOnly
            disabled
          />

          <button type="submit" disabled={savingProfile}>
            {savingProfile ? "Saving..." : "Save Profile"}
          </button>

          {profileMessage && (
            <p className="settings-success" role="status">
              {profileMessage}
            </p>
          )}
        </form>
      </section>

      <section className="settings-card">
        <div className="settings-card-heading">
          <div className="settings-icon">🔒</div>
          <div>
            <h2>Change Password</h2>
            <p>Choose a new password for your account.</p>
          </div>
        </div>

        <form onSubmit={handlePasswordUpdate}>
          <label htmlFor="new-password">New Password</label>
          <input
            id="new-password"
            type="password"
            placeholder="Enter your new password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            minLength={8}
            autoComplete="new-password"
            required
          />

          <label htmlFor="confirm-password">
            Confirm New Password
          </label>
          <input
            id="confirm-password"
            type="password"
            placeholder="Confirm your new password"
            value={confirmPassword}
            onChange={(event) =>
              setConfirmPassword(event.target.value)
            }
            minLength={8}
            autoComplete="new-password"
            required
          />

          <button type="submit" disabled={savingPassword}>
            {savingPassword ? "Updating..." : "Update Password"}
          </button>

          {passwordMessage && (
            <p className="settings-success" role="status">
              {passwordMessage}
            </p>
          )}
        </form>
      </section>

      <section className="settings-card account-details-card">
        <div className="settings-card-heading">
          <div className="settings-icon">ℹ️</div>
          <div>
            <h2>Account Details</h2>
            <p>Information about your ExpenseFlow account.</p>
          </div>
        </div>

        <div className="account-detail-row">
          <span>Account email</span>
          <strong>{email || "Not available"}</strong>
        </div>

        <div className="account-detail-row">
          <span>Application</span>
          <strong>ExpenseFlow</strong>
        </div>

        <div className="account-detail-row">
          <span>Currency</span>
          <strong>Kenyan Shilling (KSh)</strong>
        </div>
      </section>
    </div>
  );
}

export default Settings;
