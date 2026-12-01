mod assets;
use std::{fs, io, path::Path};

fn main() -> io::Result<()> {
    let dist = Path::new("dist");
    fs::create_dir_all(dist)?;
    for file in assets::FILES {
        fs::copy(file, dist.join(file))?;
    }
    Ok(())
}
