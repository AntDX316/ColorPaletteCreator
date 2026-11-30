use std::cell::RefCell;
thread_local! {static PIXELS: RefCell<Vec<u8>> = RefCell::new(Vec::new());}
#[no_mangle]
pub extern "C" fn reserve(size: usize) -> *mut u8 {
    PIXELS.with(|p| {
        let mut p = p.borrow_mut();
        p.resize(size.max(15), 0);
        p.as_mut_ptr()
    })
}
#[derive(Clone, Copy, Default)]
struct Bin {
    count: u32,
    sum: [u32; 3],
    first: usize,
}
#[no_mangle]
pub extern "C" fn extract(size: usize) -> usize {
    PIXELS.with(|p| {
        let mut pixels = p.borrow_mut();
        let mut bins = [Bin::default(); 729];
        for (index, pixel) in pixels[..size].chunks_exact(4).enumerate() {
            if pixel[3] < 128 {
                continue;
            }
            let key = pixel[..3]
                .iter()
                .fold(0, |k, &v| k * 9 + (usize::from(v) + 16) / 32);
            let bin = &mut bins[key];
            if bin.count == 0 {
                bin.first = index
            }
            bin.count += 1;
            for (sum, &v) in bin.sum.iter_mut().zip(pixel) {
                *sum += u32::from(v)
            }
        }
        let mut used: Vec<_> = bins.iter().filter(|b| b.count > 0).collect();
        used.sort_unstable_by_key(|b| (std::cmp::Reverse(b.count), b.first));
        for (i, b) in used.iter().take(5).enumerate() {
            for j in 0..3 {
                pixels[3 * i + j] = ((b.sum[j] + b.count / 2) / b.count) as u8;
            }
        }
        used.len().min(5)
    })
}
