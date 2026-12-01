import { createContext, useContext } from "react";
import { useAuth } from "./AuthContext";

const UserContext = createContext(null);

// Имя и аватар хранятся в аккаунте вошедшего пользователя
export function UserProvider({ children }) {
    const { currentUser, updateCurrentUser } = useAuth();
    const userName = currentUser?.name ?? "";
    const avatar = currentUser?.avatar ?? "";

    function setUserName(name) {
        updateCurrentUser({ name });
    }

    function setAvatar(newAvatar) {
        updateCurrentUser({ avatar: newAvatar || "" });
    }

    return (
        <UserContext.Provider
            value={{
                userName,
                setUserName,
                avatar,
                setAvatar
            }}
        >
            {children}
        </UserContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useUser() {
    const context = useContext(UserContext);

    if (context === null) {
        throw new Error(
            "useUser должен использоваться внутри UserProvider"
        );
    }

    return context;
}