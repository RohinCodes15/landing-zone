from pathlib import Path

import nflreadpy as nfl
import polars as pl

SEASONS = [2024, 2025, 2026]
OUT_DIR = Path(__file__).resolve().parent.parent / "data" / "raw"


def download_seasons(seasons: list[int] = SEASONS) -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for season in seasons:
        df = nfl.load_pbp([season])
        assert df.height > 0 and "play_type" in df.columns, f"Unexpected PBP schema for {season}"
        out_path = OUT_DIR / f"pbp_{season}.parquet"
        df.write_parquet(out_path)
        kickoffs = df.filter(pl.col("play_type") == "kickoff").height
        kickoff_attempts = (
            df.filter(pl.col("kickoff_attempt") == 1).height
            if "kickoff_attempt" in df.columns
            else None
        )
        print(
            f"{season}: {kickoffs} kickoff plays "
            f"(kickoff_attempt==1: {kickoff_attempts}, total plays: {df.height})"
        )


def main() -> None:
    download_seasons()


if __name__ == "__main__":
    main()
