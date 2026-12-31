import build_kickoffs
from download_pbp import download_seasons


def main() -> None:
    download_seasons([2026])
    build_kickoffs.main()


if __name__ == "__main__":
    main()
