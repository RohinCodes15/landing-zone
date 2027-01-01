import build_kickoffs
import build_returners
from download_pbp import download_seasons


def main() -> None:
    download_seasons([2026])
    build_kickoffs.main()
    build_returners.main()


if __name__ == "__main__":
    main()
