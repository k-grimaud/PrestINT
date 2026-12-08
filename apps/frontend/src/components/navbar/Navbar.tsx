import GoToLogin from "./Login/Login.tsx";

type Props = { onLoginClick: () => void }

const Navbar: React.FC<Props> = ({ onLoginClick }) => {
    return (
        <nav>
            {}
            <GoToLogin onLoginClick={onLoginClick} />
        </nav>
    )
}

export default Navbar