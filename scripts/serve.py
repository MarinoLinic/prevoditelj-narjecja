"""Serve the static app on loopback for local review."""

import argparse
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Timer


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=4173)
    parser.add_argument("--seconds", type=int, default=7200)
    args = parser.parse_args()
    if args.seconds <= 0:
        parser.error("--seconds must be positive")

    root = Path(__file__).resolve().parent.parent
    with ThreadingHTTPServer(("127.0.0.1", args.port),
                             partial(SimpleHTTPRequestHandler, directory=root)) as server:
        timer = Timer(args.seconds, server.shutdown)
        timer.daemon = True
        timer.start()
        try:
            print(f"http://127.0.0.1:{server.server_port}/ (PID {os.getpid()}, {args.seconds} s)", flush=True)
            server.serve_forever()
        except KeyboardInterrupt:
            pass
        finally:
            timer.cancel()


if __name__ == "__main__":
    main()
